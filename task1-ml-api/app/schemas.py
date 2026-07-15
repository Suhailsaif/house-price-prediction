from pydantic import BaseModel, Field
from typing import List

class HouseFeatures(BaseModel):
    square_footage: float = Field(..., gt=0)
    bedrooms: float = Field(..., ge=0)
    bathrooms: float = Field(..., ge=0)
    year_built: int = Field(..., ge=1800, le=2100)
    lot_size: float = Field(..., ge=0)
    distance_to_city_center: float = Field(..., ge=0)
    school_rating: float = Field(..., ge=0, le=10)

class BatchRequest(BaseModel):
    items: List[HouseFeatures]

class PredictionOut(BaseModel):
    predicted_price: float

class BatchOut(BaseModel):
    predictions: List[float]
