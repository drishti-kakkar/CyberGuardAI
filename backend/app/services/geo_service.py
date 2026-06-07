import httpx

async def get_location_from_ip(ip: str) -> dict:
    if ip in ("127.0.0.1", "localhost", "::1"):
        return {"latitude": 20.5937, "longitude": 78.9629, "city": "India", "country": "IN"}
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            res = await client.get(f"http://ip-api.com/json/{ip}?fields=lat,lon,city,countryCode,status")
            data = res.json()
            if data.get("status") == "success":
                return {"latitude": data["lat"], "longitude": data["lon"], "city": data.get("city", "Unknown"), "country": data.get("countryCode", "UN")}
    except Exception:
        pass
    return {"latitude": 20.5937, "longitude": 78.9629, "city": "Unknown", "country": "IN"}


SEED_DATA = [
    {"latitude": 19.076, "longitude": 72.877, "city": "Mumbai", "country": "IN", "scam_type": "job_scam", "risk_level": "CRITICAL"},
    {"latitude": 28.613, "longitude": 77.209, "city": "Delhi", "country": "IN", "scam_type": "phishing", "risk_level": "HIGH"},
    {"latitude": 12.971, "longitude": 77.594, "city": "Bangalore", "country": "IN", "scam_type": "investment_fraud", "risk_level": "HIGH"},
    {"latitude": 22.572, "longitude": 88.363, "city": "Kolkata", "country": "IN", "scam_type": "lottery_scam", "risk_level": "CRITICAL"},
    {"latitude": 17.385, "longitude": 78.486, "city": "Hyderabad", "country": "IN", "scam_type": "job_scam", "risk_level": "HIGH"},
    {"latitude": 13.083, "longitude": 80.270, "city": "Chennai", "country": "IN", "scam_type": "phishing", "risk_level": "MEDIUM"},
    {"latitude": 51.509, "longitude": -0.118, "city": "London", "country": "GB", "scam_type": "phishing", "risk_level": "HIGH"},
    {"latitude": 40.712, "longitude": -74.005, "city": "New York", "country": "US", "scam_type": "investment_fraud", "risk_level": "HIGH"},
    {"latitude": 1.352, "longitude": 103.819, "city": "Singapore", "country": "SG", "scam_type": "phishing", "risk_level": "MEDIUM"},
    {"latitude": 31.228, "longitude": 121.473, "city": "Shanghai", "country": "CN", "scam_type": "investment_fraud", "risk_level": "CRITICAL"},
    {"latitude": -33.868, "longitude": 151.207, "city": "Sydney", "country": "AU", "scam_type": "romance_scam", "risk_level": "HIGH"},
    {"latitude": 48.856, "longitude": 2.352, "city": "Paris", "country": "FR", "scam_type": "lottery_scam", "risk_level": "MEDIUM"},
    {"latitude": 55.755, "longitude": 37.617, "city": "Moscow", "country": "RU", "scam_type": "phishing", "risk_level": "CRITICAL"},
    {"latitude": 6.524, "longitude": 3.379, "city": "Lagos", "country": "NG", "scam_type": "investment_fraud", "risk_level": "CRITICAL"},
    {"latitude": 23.129, "longitude": 113.264, "city": "Guangzhou", "country": "CN", "scam_type": "job_scam", "risk_level": "HIGH"},
]