import os
import io
import time
from PIL import Image
from transformers import pipeline

print("Loading deepfake detection model...")

# Best available model — 94.4% accuracy, trained on real vs fake/AI
MODEL_NAME = "prithivMLmods/deepfake-detector-model-v1"

try:
    detector = pipeline(
        "image-classification",
        model=MODEL_NAME,
        device=-1  # CPU
    )
    MODEL_LOADED = True
    print("✅ Deepfake model loaded!")
except Exception as e:
    print(f"❌ Model failed: {e}")
    MODEL_LOADED = False


def _preprocess(image_bytes: bytes) -> Image.Image:
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    img = img.resize((512, 512), Image.LANCZOS)
    return img


async def analyze_image_for_deepfake(image_bytes: bytes) -> dict:
    start = time.time()

    if not MODEL_LOADED:
        return _fallback(start, "Model not loaded")

    try:
        img = _preprocess(image_bytes)
        results = detector(img)

        print(f"Raw model output: {results}")  # debug

        # Parse results — labels: "Fake" / "Real"
        fake_score = 0.0
        real_score = 0.0

        for r in results:
            label = r["label"].lower()
            score = r["score"]
            if any(w in label for w in ["fake", "deepfake", "artificial", "ai", "synthetic"]):
                fake_score = max(fake_score, score)
            elif any(w in label for w in ["real", "authentic", "genuine"]):
                real_score = max(real_score, score)

        # If neither matched, use position (first result is usually highest)
        if fake_score == 0.0 and real_score == 0.0:
            # fallback: check label names directly
            for r in results:
                if r["score"] == max(x["score"] for x in results):
                    if "fake" in r["label"].lower() or "deepfake" in r["label"].lower():
                        fake_score = r["score"]
                    else:
                        real_score = r["score"]

        deepfake_probability = int(fake_score * 100)
        confidence = int(max(fake_score, real_score) * 100)

        # Signals
        signals = []
        if deepfake_probability >= 65:
            signals = [
                f"AI/deepfake probability: {fake_score:.1%}",
                "Visual patterns match synthetic image generation",
                "Pixel-level analysis detected non-authentic content"
            ]
        elif deepfake_probability >= 40:
            signals = [
                f"Mixed signals — {fake_score:.1%} fake probability",
                "Some patterns consistent with AI generation",
                "Could not definitively confirm authenticity"
            ]
        else:
            signals = [
                f"Authentic probability: {real_score:.1%}",
                "Natural image patterns detected",
                "No significant AI generation artifacts found"
            ]

        # Verdict
        if deepfake_probability <= 30:
            verdict = "AUTHENTIC"
            is_deepfake = False
            manipulation_type = "authentic"
            plain_english = f"This image appears to be a real photograph. The model is {real_score:.0%} confident it is authentic."
            recommended_action = "SAFE_TO_TRUST"
        elif deepfake_probability <= 50:
            verdict = "LIKELY_AUTHENTIC"
            is_deepfake = False
            manipulation_type = "authentic"
            plain_english = f"This image is probably real. Model gives {fake_score:.0%} chance of manipulation — likely genuine."
            recommended_action = "SAFE_TO_TRUST"
        elif deepfake_probability <= 65:
            verdict = "SUSPICIOUS"
            is_deepfake = False
            manipulation_type = "unknown"
            plain_english = f"Mixed results. Model sees {fake_score:.0%} probability of AI generation. Verify from original source."
            recommended_action = "VERIFY_INDEPENDENTLY"
        else:
            verdict = "FAKE"
            is_deepfake = True
            manipulation_type = "ai_generated_full"
            plain_english = f"This image is likely AI generated or deepfaked. Model confidence: {fake_score:.0%}."
            recommended_action = "DO_NOT_TRUST"

        return {
            "is_deepfake": is_deepfake,
            "confidence": confidence,
            "deepfake_probability": deepfake_probability,
            "manipulation_type": manipulation_type,
            "signals": signals,
            "verdict": verdict,
            "plain_english": plain_english,
            "recommended_action": recommended_action,
            "processing_time_ms": int((time.time() - start) * 1000)
        }

    except Exception as e:
        return _fallback(start, str(e))


def _fallback(start: float, reason: str) -> dict:
    return {
        "is_deepfake": False,
        "confidence": 30,
        "deepfake_probability": 30,
        "manipulation_type": "unknown",
        "signals": [f"Analysis error: {reason}"],
        "verdict": "SUSPICIOUS",
        "plain_english": "Could not complete analysis. Please try again.",
        "recommended_action": "VERIFY_INDEPENDENTLY",
        "processing_time_ms": int((time.time() - start) * 1000)
    }