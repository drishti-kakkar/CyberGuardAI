from fastapi import APIRouter, Request
from app.services.geo_service import get_location_from_ip, SEED_DATA
import os

router = APIRouter(prefix="/api/heatmap", tags=["heatmap"])

try:
    from supabase import create_client
    sb = create_client(os.getenv("SUPABASE_URL", ""), os.getenv("SUPABASE_KEY", ""))
    SUPABASE_OK = bool(os.getenv("SUPABASE_URL"))
except Exception:
    SUPABASE_OK = False


@router.get("/points")
async def get_heatmap_points():
    points = list(SEED_DATA)
    if SUPABASE_OK:
        try:
            res = sb.table("scam_reports")\
                .select("latitude,longitude,city,country,scam_type,risk_level,created_at")\
                .order("created_at", desc=True).limit(500).execute()
            if res.data:
                points = points + res.data
        except Exception:
            pass
    return {"points": points, "total": len(points)}


@router.get("/stats")
async def get_stats():
    if SUPABASE_OK:
        try:
            res = sb.table("scam_reports").select("scam_type, risk_level").execute()
            data = res.data or []
            from collections import Counter
            types = Counter(r["scam_type"] for r in data)
            return {
                "total_reports": len(data),
                "top_scam_type": types.most_common(1)[0][0] if types else "job_scam",
                "by_type": dict(types)
            }
        except Exception:
            pass
    return {
        "total_reports": 15,
        "top_scam_type": "job_scam",
        "by_type": {"job_scam": 5, "phishing": 4, "investment_fraud": 3, "lottery_scam": 2}
    }


@router.post("/report")
async def save_report(request: Request, payload: dict):
    if not SUPABASE_OK:
        return {"saved": False, "reason": "Supabase not configured"}
    client_ip = request.client.host if request.client else "127.0.0.1"
    location = await get_location_from_ip(client_ip)
    try:
        sb.table("scam_reports").insert({
            "latitude": location["latitude"],
            "longitude": location["longitude"],
            "city": location["city"],
            "country": location["country"],
            "scam_type": payload.get("category", "suspicious"),
            "risk_level": payload.get("overall_risk", "MEDIUM"),
        }).execute()
        return {"saved": True}
    except Exception as e:
        return {"saved": False, "reason": str(e)}