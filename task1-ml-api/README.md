# Task 1 — Housing Price Prediction API

## Run locally
    pip install -r requirements.txt
    python app/train.py        # creates model.pkl
    uvicorn app.main:app --reload

Swagger UI: http://localhost:8000/docs

## Run with Docker
    docker build -t house-price-api .
    docker run -p 8000:8000 house-price-api

## Endpoints
- GET  /health           – liveness check
- GET  /model-info        – coefficients + r2/mae/rmse
- POST /predict           – single house -> {predicted_price}
- POST /predict/batch     – {"items":[...]} -> {"predictions":[...]}
