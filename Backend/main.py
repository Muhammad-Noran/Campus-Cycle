import os
from pathlib import Path

import joblib
import pandas as pd
from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

BASE = Path(__file__).resolve().parent.parent
df = pd.read_csv(BASE / "clean.csv", parse_dates=["datetime"])
df["weekend"] = df["weekday"].isin([5, 6]).astype(int)
model = joblib.load(BASE / "model.joblib")

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_methods=["*"],
    allow_headers=["*"],
)


def filtered(start: str | None = None, end: str | None = None,
             season: int | None = None, weather: int | None = None,
             workingday: int | None = None):
    d = df
    if start:
        d = d[d["datetime"] >= pd.to_datetime(start)]
    if end:
        d = d[d["datetime"] < pd.to_datetime(end) + pd.Timedelta(days=1)]
    if season is not None:
        d = d[d["season"] == season]
    if weather is not None:
        d = d[d["weather"] == weather]
    if workingday is not None:
        d = d[d["workingday"] == workingday]
    return d


def average_by(d, columns):
    return d.groupby(columns)["count"].mean().round(1).reset_index().to_dict("records")


@app.get("/stats/kpis")
def kpis(d=Depends(filtered)):
    if d.empty:
        return {"total_rentals": 0, "avg_per_hour": 0, "avg_per_day": 0,
                "peak_hour": None, "from": None, "to": None}
    daily = d.groupby(d["datetime"].dt.date)["count"].sum()
    return {
        "total_rentals": int(d["count"].sum()),
        "avg_per_hour": round(float(d["count"].mean()), 1),
        "avg_per_day": round(float(daily.mean()), 1),
        "peak_hour": int(d.groupby("hour")["count"].mean().idxmax()),
        "from": str(d["datetime"].min().date()),
        "to": str(d["datetime"].max().date()),
    }


@app.get("/stats/hourly")
def hourly(d=Depends(filtered)):
    return average_by(d, "hour")


@app.get("/stats/monthly")
def monthly(d=Depends(filtered)):
    return average_by(d, "month")


@app.get("/stats/weekend")
def weekend(d=Depends(filtered)):
    return average_by(d, ["hour", "weekend"])


@app.get("/stats/weather")
def by_weather(d=Depends(filtered)):
    return average_by(d, "weather")


@app.get("/stats/heatmap")
def heatmap(d=Depends(filtered)):
    return average_by(d, ["weekday", "hour"])


@app.get("/records")
def records(page: int = 1, size: int = 20, sort: str = "datetime",
            desc: bool = False, search: str = "", d=Depends(filtered)):
    if search:
        d = d[d["datetime"].astype(str).str.contains(search, regex=False)]
    if sort not in d.columns:
        sort = "datetime"
    d = d.sort_values(sort, ascending=not desc)
    page, size = max(page, 1), min(max(size, 1), 100)
    rows = d.iloc[(page - 1) * size: page * size]
    return {"total": len(d), "rows": rows.astype({"datetime": str}).to_dict("records")}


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


@app.post("/predict")
def predict(x: Inputs):
    value = model.predict(pd.DataFrame([x.model_dump()]))[0]
    return {"predicted_rentals": max(0, round(float(value)))}
from fastapi import HTTPException
from rag import ask
from stats_chat import stats_answer

class Question(BaseModel):
    question: str


@app.post("/chat")
def chat(q: Question):
    result = stats_answer(q.question, df)
    if result:
        return result
    try:
        return ask(q.question)
    except Exception as error:
        print("Chat error:", error)
        raise HTTPException(503, "The chatbot is busy. Please try again in a minute.")