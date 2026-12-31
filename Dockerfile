FROM python:3.12-slim
WORKDIR /app
COPY Backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY Backend ./Backend
COPY docs ./docs
COPY train.csv .
RUN python Backend/build_data.py
CMD uvicorn main:app --app-dir Backend --host 0.0.0.0 --port ${PORT:-8000}