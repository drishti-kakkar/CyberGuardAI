from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from app.routers.analyze import router as analyze_router
from app.routers.health import router as health_router
from app.routers.heatmap import router as heatmap_router
from app.routers.deepfake import router as deepfake_router

app = FastAPI(
    title="CyberGuard AI",
    description="AI-powered scam detection API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router)
app.include_router(analyze_router)
app.include_router(heatmap_router)
app.include_router(deepfake_router)

@app.get("/")
def root():
    return {"status": "CyberGuard AI is running"}