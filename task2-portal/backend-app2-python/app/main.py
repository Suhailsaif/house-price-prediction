"""App2 Python backend: market analysis + aggregate stats, with caching.
Integrates with the Task-1 ML model container for the what-if tool.
"""
import os
from functools import lru_cache

import httpx
import pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

ML_API_URL = os.getenv("ML_API_URL", "http://localhost:8000")
DF = pd.read_csv("data/House_Price_Dataset.csv")

app = FastAPI(title="App2 Market Analysis Backend")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class WhatIfRequest(BaseModel):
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


# Cached: repeated calls with the same filter skip recomputation (perf optimisation).
@lru_cache(maxsize=32)
def _compute_stats(min_bedrooms: float):
    filtered = DF[DF["bedrooms"] >= min_bedrooms]
    if filtered.empty:
        return {"count": 0, "avg_price": 0, "median_price": 0, "by_bedrooms": []}

    by_bed = (
        filtered.groupby("bedrooms")["price"]
        .agg(avg_price="mean", n="count")
        .reset_index()
        .sort_values("bedrooms")
    )
    return {
        "count": int(len(filtered)),
        "avg_price": round(float(filtered["price"].mean()), 2),
        "median_price": round(float(filtered["price"].median()), 2),
        "by_bedrooms": [
            {"bedrooms": row.bedrooms, "avg_price": round(row.avg_price, 2), "count": int(row.n)}
            for row in by_bed.itertuples()
        ],
    }


@app.get("/market/stats")
def market_stats(minBedrooms: float = 0):
    return _compute_stats(minBedrooms)


@app.post("/market/what-if")
async def what_if(item: WhatIfRequest):
    async with httpx.AsyncClient(timeout=10) as client:
        try:
            r = await client.post(f"{ML_API_URL}/predict", json=item.dict())
            r.raise_for_status()
        except httpx.HTTPError as e:
            raise HTTPException(502, f"ML model unavailable: {e}")
    return r.json()
