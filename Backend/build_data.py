"""Creates clean.csv and model.joblib from train.csv (same steps as eda.ipynb)."""
from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

ROOT = Path(__file__).resolve().parent.parent
source = ROOT / "train.csv"
if not source.exists():
    source = Path("/etc/secrets/train.csv")  # Render Secret File

df = pd.read_csv(source, parse_dates=["datetime"])
df["year"] = df["datetime"].dt.year
df["month"] = df["datetime"].dt.month
df["hour"] = df["datetime"].dt.hour
df["weekday"] = df["datetime"].dt.dayofweek
df.to_csv(ROOT / "clean.csv", index=False)

cats = ["hour", "month", "weekday", "season", "weather"]
features = cats + ["year", "holiday", "workingday", "temp", "humidity", "windspeed"]

data = df.sort_values("datetime")
cut = int(len(data) * 0.8)
train, test = data.iloc[:cut], data.iloc[cut:]

prep = ColumnTransformer(
    [("cat", OneHotEncoder(handle_unknown="ignore"), cats)], remainder="passthrough")
model = Pipeline([("prep", prep), ("lr", LinearRegression())])
model.fit(train[features], train["count"])

pred = model.predict(test[features]).clip(0)
print("Model MAE:", round(mean_absolute_error(test["count"], pred), 1))
joblib.dump(model, ROOT / "model.joblib")
