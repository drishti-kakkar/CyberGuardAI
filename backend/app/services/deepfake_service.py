import os
import io
from math import gcd
from PIL import Image, ExifTags
from dotenv import load_dotenv

load_dotenv()

async def analyze_image_for_deepfake(image_bytes: bytes) -> dict:
    try:
        image = Image.open(io.BytesIO(image_bytes))
        signals = []
        risk_score = 0

        # CHECK 1: EXIF metadata
        exif_data = None
        try:
            exif_data = image._getexif()
        except Exception:
            pass

        if not exif_data:
            signals.append("No camera EXIF metadata — AI images typically have none")
            risk_score += 30
        else:
            has_camera = any(
                ExifTags.TAGS.get(k, "") in ["Make", "Model", "DateTime"]
                for k in exif_data.keys()
            )
            if not has_camera:
                signals.append("EXIF present but no camera model found")
                risk_score += 15

        # CHECK 2: Suspicious dimensions
        w, h = image.size
        ai_exact_sizes = [
            (512,512),(1024,1024),(768,768),(512,768),
            (768,512),(1024,768),(768,1024),(2048,2048)
        ]
        if (w, h) in ai_exact_sizes:
            signals.append(f"Exact {w}×{h}px — standard AI model output size")
            risk_score += 25

        def is_power_of_2(n):
            return n > 0 and (n & (n-1)) == 0

        if is_power_of_2(w) and is_power_of_2(h):
            signals.append("Dimensions are perfect powers of 2 — common in AI generation")
            risk_score += 15

        # CHECK 3: File size ratio
        file_kb = len(image_bytes) / 1024
        pixels = w * h
        ratio = file_kb / (pixels / 10000)
        if ratio < 1.5:
            signals.append("Unusually low file size for image dimensions")
            risk_score += 10

        # CHECK 4: Color distribution
        if image.mode in ("RGB", "RGBA"):
            rgb = image.convert("RGB")
            rgb.thumbnail((64, 64))
            pixels_list = list(rgb.getdata())

            r_vals = [p[0] for p in pixels_list]
            g_vals = [p[1] for p in pixels_list]
            b_vals = [p[2] for p in pixels_list]

            def variance(vals):
                mean = sum(vals) / len(vals)
                return sum((v - mean) ** 2 for v in vals) / len(vals)

            r_var = variance(r_vals)
            g_var = variance(g_vals)
            b_var = variance(b_vals)
            avg_var = (r_var + g_var + b_var) / 3

            if avg_var < 800:
                signals.append("Smooth color distribution — common in AI-generated faces")
                risk_score += 20

            channel_diff = abs(r_var - g_var) + abs(g_var - b_var)
            if channel_diff < 200:
                signals.append("Near-identical RGB channel variance — GAN artifact pattern")
                risk_score += 15

        # CHECK 5: Image mode
        if image.mode == "RGBA":
            signals.append("Transparency layer — unusual for real photographs")
            risk_score += 10

        # CHECK 6: Aspect ratio
        g = gcd(w, h)
        actual_ratio = (w//g, h//g)
        common_ratios = [(4,3),(3,4),(16,9),(9,16),(3,2),(2,3),(1,1),(4,5),(5,4)]
        if actual_ratio not in common_ratios:
            signals.append("Unusual aspect ratio — not standard camera format")
            risk_score += 10

        risk_score = min(100, risk_score)

        if risk_score >= 60:
            return {
                "is_deepfake": True,
                "confidence": 75,
                "deepfake_probability": risk_score,
                "manipulation_type": "ai_generated_face",
                "signals": signals[:5],
                "verdict": "FAKE",
                "plain_english": "Multiple AI-generation patterns detected. This image is likely AI-generated or deepfaked.",
                "recommended_action": "DO_NOT_TRUST",
            }
        elif risk_score >= 35:
            return {
                "is_deepfake": False,
                "confidence": 60,
                "deepfake_probability": risk_score,
                "manipulation_type": "unknown",
                "signals": signals[:5],
                "verdict": "SUSPICIOUS",
                "plain_english": "Some suspicious patterns found. Verify from original source.",
                "recommended_action": "VERIFY_INDEPENDENTLY",
            }
        else:
            return {
                "is_deepfake": False,
                "confidence": 65,
                "deepfake_probability": risk_score,
                "manipulation_type": "authentic",
                "signals": signals if signals else ["Natural color distribution", "Standard photo dimensions", "Camera metadata present"],
                "verdict": "LIKELY_AUTHENTIC",
                "plain_english": "No major AI-generation patterns detected. Image appears authentic.",
                "recommended_action": "LIKELY_SAFE",
            }

    except Exception:
        return get_fallback()


def get_fallback() -> dict:
    return {
        "is_deepfake": False,
        "confidence": 30,
        "deepfake_probability": 30,
        "manipulation_type": "unknown",
        "signals": ["Could not analyze image — please try again"],
        "verdict": "SUSPICIOUS",
        "plain_english": "Analysis failed. Please try uploading again.",
        "recommended_action": "VERIFY_INDEPENDENTLY",
    }