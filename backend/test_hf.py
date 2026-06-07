import httpx
import asyncio
import os
from dotenv import load_dotenv

load_dotenv()

HF_KEY = os.getenv("HF_API_KEY")
MODEL = "https://api-inference.huggingface.co/models/dima806/deepfake_vs_real_image_detection"

async def test():
    print(f"Key: {HF_KEY[:15] if HF_KEY else 'NOT FOUND'}...")
    async with httpx.AsyncClient(timeout=30) as client:
        r = await client.get(MODEL, headers={"Authorization": f"Bearer {HF_KEY}"})
        print(f"Status: {r.status_code}")
        print(f"Response: {r.text[:300]}")

asyncio.run(test())