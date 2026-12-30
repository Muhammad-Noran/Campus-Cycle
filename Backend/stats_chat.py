import re

# words that ask for a part of the data, which this file does not calculate
FILTER_WORDS = re.compile(
    r"\b(20\d\d|spring|summer|fall|winter|january|february|march|april|may|june|july|august|"
    r"september|october|november|december|weekend|weekday|holiday|working|rain|snow|clear|mist)\b"
)


def reply(text):
    source = {"number": 1, "file": "train.csv (calculated by the backend)", "page": "n/a",
              "snippet": "Calculated from the cleaned dataset, not written by the AI"}
    return {"answer": text, "sources": [source]}


def stats_answer(question, df):
    q = question.lower()
    total = re.search(r"total (number of )?(bike )?rentals|how many (bikes were rented|rentals)", q)
    peak = re.search(r"(peak|busiest) hour", q)
    per_day = re.search(r"average (bike )?(rentals )?(per|a) day", q)
    per_hour = re.search(r"average (bike )?(rentals )?(per|an) hour", q)

    if not (total or peak or per_day or per_hour):
        return None  # not a number question, so the documents will answer it

    if FILTER_WORDS.search(q):
        return {"answer": "In chat I can only calculate figures for the whole dataset. "
                          "Please use the dashboard filters for this question.", "sources": []}
    if total:
        return reply(f"Total rentals in the dataset: {int(df['count'].sum()):,} [1]")
    if peak:
        hour = int(df.groupby("hour")["count"].mean().idxmax())
        return reply(f"The busiest hour on average is {hour}:00 [1]")
    if per_day:
        daily = df.groupby(df["datetime"].dt.date)["count"].sum()
        return reply(f"Average rentals per recorded day: {daily.mean():,.1f} [1]")
    return reply(f"Average rentals per hour: {df['count'].mean():,.1f} [1]")
