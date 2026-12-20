"""Compatibility response for older clients. No audio processing or storage."""
from fastapi import FastAPI, HTTPException

app = FastAPI()

@app.get("/api/health")
def health_check():
    return {"evaluation": "on-device-only"}

@app.get("/api/benchmarks")
@app.post("/api/evaluate-recitation")
def retired():
    raise HTTPException(status_code=410, detail="Use on-device evaluation in the updated app.")
