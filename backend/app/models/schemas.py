from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from enum import Enum

class RiskLevel(str, Enum):
    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"

class RecommendedAction(str, Enum):
    IGNORE = "IGNORE"
    REPORT = "REPORT"
    BLOCK = "BLOCK"
    SAFE_TO_PROCEED = "SAFE_TO_PROCEED"

class TextAnalysisRequest(BaseModel):
    content: str
    content_type: Optional[str] = "text"

class URLAnalysisRequest(BaseModel):
    url: str

class AnalysisResult(BaseModel):
    scam_probability: int
    phishing_score: int
    urgency_manipulation: int
    emotional_manipulation: int
    overall_risk: str
    category: str
    signals_fired: List[str]
    plain_english_reason: str
    recommended_action: str
    confidence: int
    url_analysis: Optional[dict] = None
    processing_time_ms: Optional[int] = None

class CommunityReport(BaseModel):
    category: str
    region: Optional[str] = None
    confirmed: bool = True
