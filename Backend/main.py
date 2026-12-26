from pathlib import Path
import joblib
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel

BASE = Path(__file__).resolve().parent.parent
df = pd.read_csv(BASE / "clean.csv")
model = joblib.load(BASE / "model.joblib")
app = FastAPI()

class Inputs(BaseModel):
    hour: int = 17
    month: int = 6
    weekday: int = 2
    season: int = 2
    weather: int = 1
    year: int = 2012
    holiday: int = 0
    workingday: int = 1
    temp: float = 25
    humidity: float = 60
    windspeed: float = 12

@app.get("/stats/hourly")
def hourly():
    return df.groupby("hour")["count"].mean().round(1).to_dict()

@app.post("/predict")
def predict(x: Inputs):
    value = model.predict(pd.DataFrame([x.model_dump()]))[0]
    return {"predicted_rentals": max(0, round(float(value)))}