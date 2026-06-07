import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

client = Groq(api_key=os.getenv("GROQ_API_KEY"))

SYSTEM_PROMPT = """You are CyberGuard AI — an elite cybersecurity analysis engine specializing in detecting scams, phishing, and social engineering attacks.

Analyze the provided content and return ONLY a valid JSON object (no markdown, no explanation outside JSON) with this exact structure:

{
  "scam_probability": <integer 0-100>,
  "phishing_score": <integer 0-100>,
  "urgency_manipulation": <integer 0-100>,
  "emotional_manipulation": <integer 0-100>,
  "overall_risk": <"LOW" | "MEDIUM" | "HIGH" | "CRITICAL">,
  "category": <"job_scam" | "phishing" | "lottery_scam" | "investment_fraud" | "romance_scam" | "tech_support_scam" | "safe" | "suspicious">,
  "signals_fired": [<list of specific red flags detected as strings, max 5>],
  "plain_english_reason": <"1-2 sentence explanation for a non-technical user">,
  "recommended_action": <"IGNORE" | "REPORT" | "BLOCK" | "SAFE_TO_PROCEED">,
  "confidence": <integer 0-100>
}

Be accurate and strict. Most legitimate messages score below 20. Only flag genuine threats."""

async def analyze_content(content: str, content_type: str = "text") -> dict:
    """
    Analyze content for scam/phishing signals using Groq LLaMA.
    Returns structured JSON scores.
    """
    user_message = f"Content type: {content_type}\n\nContent to analyze:\n{content}"
    
    try:
        response = client.chat.completions.create(
           model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_message}
            ],
            temperature=0.1,
            max_tokens=800,
            response_format={"type": "json_object"}
        )
        
        raw = response.choices[0].message.content
        result = json.loads(raw)
        
        required_keys = [
            "scam_probability", "phishing_score", "urgency_manipulation",
            "emotional_manipulation", "overall_risk", "category",
            "signals_fired", "plain_english_reason", "recommended_action", "confidence"
        ]
        for key in required_keys:
            if key not in result:
                result[key] = get_default_value(key)
        
        return result
        
    except json.JSONDecodeError:
        return get_fallback_response()
    except Exception as e:
        raise Exception(f"Groq API error: {str(e)}")

def get_default_value(key: str):
    defaults = {
        "scam_probability": 0,
        "phishing_score": 0,
        "urgency_manipulation": 0,
        "emotional_manipulation": 0,
        "overall_risk": "LOW",
        "category": "suspicious",
        "signals_fired": [],
        "plain_english_reason": "Could not analyze content.",
        "recommended_action": "IGNORE",
        "confidence": 50
    }
    return defaults.get(key, None)

def get_fallback_response() -> dict:
    return {
        "scam_probability": 50,
        "phishing_score": 50,
        "urgency_manipulation": 50,
        "emotional_manipulation": 50,
        "overall_risk": "MEDIUM",
        "category": "suspicious",
        "signals_fired": ["Unable to fully analyze — treat with caution"],
        "plain_english_reason": "Analysis was inconclusive. Treat this content with caution.",
        "recommended_action": "IGNORE",
        "confidence": 30
    }
