"""App1 Python backend: validates form data and forwards to the Task-1 ML model container."""
import os, httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ML_API_URL = os.getenv("ML_API_URL", "http://localhost:8000")
app = FastAPI(title="App1 Estimator Backend")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

class HouseFeatures(BaseModel):
    square_footage: float = Field(..., gt=0)
    bedrooms: float = Field(..., ge=0)
    bathrooms: float = Field(..., ge=0)
    year_built: int = Field(..., ge=1800, le=2100)
    lot_size: float = Field(..., ge=0)
    distance_to_city_center: float = Field(..., ge=0)
    school_rating: float = Field(..., ge=0, le=10)

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/estimate")
async def estimate(item: HouseFeatures):
    async with httpx.AsyncClient(timeout=10) as client:
        try:
            r = await client.post(f"{ML_API_URL}/predict", json=item.dict())
            r.raise_for_status()
        except httpx.HTTPError as e:
            raise HTTPException(502, f"ML model unavailable: {e}")
    return r.json()
