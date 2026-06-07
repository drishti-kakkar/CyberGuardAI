import httpx
import re
from urllib.parse import urlparse
from datetime import datetime

SUSPICIOUS_TLDS = {".xyz", ".top", ".click", ".loan", ".work", ".gq", ".tk", ".ml", ".cf", ".ga"}
BRAND_KEYWORDS = ["paypal", "amazon", "google", "apple", "microsoft", "netflix", "bank", "secure", "login", "verify", "account", "update"]

async def check_url(url: str) -> dict:
    """
    Check a URL for phishing/scam signals.
    Returns risk analysis without storing the URL.
    """
    result = {
        "url_provided": True,
        "is_accessible": False,
        "domain_age_suspicious": False,
        "uses_https": False,
        "brand_spoofing_detected": False,
        "suspicious_tld": False,
        "redirect_chain_length": 0,
        "url_signals": [],
        "url_risk_score": 0
    }
    
    try:
        parsed = urlparse(url)
        domain = parsed.netloc.lower()
        
        result["uses_https"] = parsed.scheme == "https"
        if not result["uses_https"]:
            result["url_signals"].append("No HTTPS — connection is not encrypted")
            result["url_risk_score"] += 20
        
        tld = "." + domain.split(".")[-1] if "." in domain else ""
        if tld in SUSPICIOUS_TLDS:
            result["suspicious_tld"] = True
            result["url_signals"].append(f"Suspicious domain extension: {tld}")
            result["url_risk_score"] += 25
        
        for brand in BRAND_KEYWORDS:
            if brand in domain and not domain.endswith(f"{brand}.com"):
                result["brand_spoofing_detected"] = True
                result["url_signals"].append(f"Possible brand impersonation: '{brand}' in domain")
                result["url_risk_score"] += 35
                break
        
        subdomain_count = len(domain.split(".")) - 2
        if subdomain_count > 2:
            result["url_signals"].append(f"Unusually deep subdomain structure ({subdomain_count} levels)")
            result["url_risk_score"] += 15
        
        if re.search(r'\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', domain):
            result["url_signals"].append("URL uses raw IP address instead of domain name")
            result["url_risk_score"] += 30
        
        async with httpx.AsyncClient(follow_redirects=True, timeout=5.0) as client:
            response = await client.get(url)
            result["is_accessible"] = True
            result["redirect_chain_length"] = len(response.history)
            
            if len(response.history) > 2:
                result["url_signals"].append(f"Multiple redirects detected ({len(response.history)} hops)")
                result["url_risk_score"] += 10
                
    except httpx.TimeoutException:
        result["url_signals"].append("URL timed out — may be down or blocking scanners")
    except Exception as e:
        result["url_signals"].append("Could not reach URL for live check")
    
    result["url_risk_score"] = min(100, result["url_risk_score"])
    return result
