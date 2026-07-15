import joblib, pandas as pd
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .schemas import HouseFeatures, BatchRequest, PredictionOut, BatchOut

app = FastAPI(title="Housing Price Prediction API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

try:
    bundle = joblib.load("model.pkl")
    model, FEATURES, METRICS = bundle["model"], bundle["features"], bundle["metrics"]
except FileNotFoundError:
    model = FEATURES = METRICS = None  # run train.py first

def _predict_df(df: pd.DataFrame):
    if model is None:
        raise HTTPException(500, "Model not trained. Run train.py to generate model.pkl")
    return model.predict(df[FEATURES]).round(2).tolist()

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model is not None}

@app.get("/model-info")
def model_info():
    if model is None:
        raise HTTPException(500, "Model not trained yet")
    return {
        "features": FEATURES,
        "coefficients": dict(zip(FEATURES, model.coef_.round(4).tolist())),
        "intercept": round(model.intercept_, 4),
        "metrics": METRICS,
    }

@app.post("/predict", response_model=PredictionOut)
def predict_single(item: HouseFeatures):
    df = pd.DataFrame([item.dict()])
    return {"predicted_price": _predict_df(df)[0]}

@app.post("/predict/batch", response_model=BatchOut)
def predict_batch(req: BatchRequest):
    df = pd.DataFrame([i.dict() for i in req.items])
    return {"predictions": _predict_df(df)}
