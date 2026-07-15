"""Train a simple linear regression model on House_Price_Dataset.csv and save it."""
import pandas as pd, joblib
from sklearn.linear_model import LinearRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import r2_score, mean_absolute_error, mean_squared_error

FEATURES = ["square_footage", "bedrooms", "bathrooms", "year_built",
            "lot_size", "distance_to_city_center", "school_rating"]

def main():
    df = pd.read_csv("data/House_Price_Dataset.csv")
    X, y = df[FEATURES], df["price"]
    X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)

    model = LinearRegression().fit(X_tr, y_tr)
    pred = model.predict(X_te)

    metrics = {
        "r2_score": round(r2_score(y_te, pred), 4),
        "mae": round(mean_absolute_error(y_te, pred), 2),
        "rmse": round(mean_squared_error(y_te, pred) ** 0.5, 2),
        "n_train": len(X_tr), "n_test": len(X_te),
    }
    joblib.dump({"model": model, "features": FEATURES, "metrics": metrics}, "model.pkl")
    print("Saved model.pkl ->", metrics)

if __name__ == "__main__":
    main()
