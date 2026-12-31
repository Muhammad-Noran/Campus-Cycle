# CampusCycle: Smart Bicycle Demand Intelligence

A dashboard that explores hourly bike rental demand and estimates it with linear regression.
Introduction to Data Science semester project.

## Live links

- Dashboard (Vercel): https://campuscycle-hazel.vercel.app
- Backend API docs (Railway): https://backend-production-26f4bac2.up.railway.app/docs

## Chatbot

Documents are split into chunks, turned into Gemini embeddings and searched with FAISS (using LangChain).
Gemini answers only from the retrieved passages. Dataset questions such as total rentals are calculated by the backend.
To run it locally, copy `.env.example` to `.env` and add your Gemini API key.

## Docker

A `Dockerfile` for the backend is included. It needs `train.csv` in the project folder.

## Features

- Overview with key figures and average rentals by hour
- Explore Data: filters, weekday vs weekend, month, weather, hour-by-day heatmap and a searchable, sortable records table
- EDA & Insights: main findings from the notebook
- Predictions: estimated rentals for a chosen hour and weather

- About: data, method and limitations
- AI Assistant: chatbot that answers from bike-sharing documents and shows its sources
## Tech stack

Python, pandas, scikit-learn, FastAPI, React, Recharts, Vite.

## Data

Kaggle [Bike Sharing Demand](https://www.kaggle.com/c/bike-sharing-demand) (`train.csv`):
10,886 hourly records from 2011 and 2012, covering days 1 to 19 of each month.
The data files are not stored in this repository.

## Model results

Trained on the first 80% of records by date and tested on the last 20%.

| | MAE | RMSE | R² |
|---|---|---|---|
| Baseline (training average) | 176.6 | 233.9 | -0.156 |
| Linear regression | 98.2 | 131.1 | 0.637 |

The model guesses too high for quiet hours and too low for busy hours. It is not a live forecast.

## Run it on your computer

You need Python and Node.js. The commands below are for Windows PowerShell.

1. Clone the project.

   ```
   git clone https://github.com/Muhammad-Noran/Campus-Cycle.git
   cd Campus-Cycle
   ```

2. Download `train.csv` from Kaggle and put it in the project folder.

3. Install the Python packages.

   ```
   py -m pip install -r Backend/requirements.txt matplotlib seaborn notebook
   ```

4. Open `eda.ipynb` and run all cells. This creates `clean.csv` and `model.joblib`.

5. Start the backend.

   ```
   cd Backend
   py -m uvicorn main:app --reload
   ```

6. In a second terminal, start the frontend.

   ```
   cd frontend
   npm.cmd install
   npm.cmd run dev
   ```

7. Open http://localhost:5173. The API documentation is at http://127.0.0.1:8000/docs.

## Settings

| Variable | Used by | Default |
|---|---|---|
| `VITE_API_URL` | frontend | `http://127.0.0.1:8000` |
| `FRONTEND_URL` | backend | `http://localhost:5173` |

## Screenshots

### Overview
![Overview page](screenshots/overview.png)

### EDA and insights
![EDA page](screenshots/eda.png)

### Predictions
![Predictions page](screenshots/predict.png)

### AI Assistant
![AI Assistant page](screenshots/chat.png)