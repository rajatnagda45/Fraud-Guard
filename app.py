# app.py
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware  # ADD THIS
from pydantic import BaseModel, Field
# ... rest of your imports

from typing import List, Optional, Union
import numpy as np
import traceback

from model_utils import load_model, load_optional_objects, preprocess_input

app = FastAPI(title="Fraud Detection API", version="1.0")

# ADD CORS MIDDLEWARE - Add this right after creating the app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# load model on startup
MODEL = None
ENCODER = None
FEATURE_COLUMNS = None

@app.on_event("startup")
def startup_event():
    global MODEL, ENCODER, FEATURE_COLUMNS
    MODEL = load_model()
    ENCODER, FEATURE_COLUMNS = load_optional_objects()

class Transaction(BaseModel):
    step: Optional[float] = Field(0.0, description="time step")
    type: Optional[str] = Field("PAYMENT", description="transaction type, e.g. PAYMENT, TRANSFER")
    amount: Optional[float] = 0.0
    oldbalanceOrg: Optional[float] = 0.0
    newbalanceOrig: Optional[float] = 0.0
    oldbalanceDest: Optional[float] = 0.0
    newbalanceDest: Optional[float] = 0.0
    # add any other fields your model expects

class BatchRequest(BaseModel):
    transactions: List[Transaction]

@app.get("/")
def health():
    return {"status": "ok", "model_loaded": MODEL is not None}

@app.post("/predict")
def predict(transaction: Transaction):
    try:
        data = transaction.dict()
        X, cols = preprocess_input(data, encoder=ENCODER, feature_columns=FEATURE_COLUMNS)
        proba = MODEL.predict_proba(X)[:, 1] if hasattr(MODEL, "predict_proba") else None
        pred = MODEL.predict(X).tolist()
        result = {
            "prediction": int(pred[0]),
            "probability": float(proba[0]) if proba is not None else None,
            "used_features": cols
        }
        return result
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/predict_batch")
def predict_batch(req: BatchRequest):
    try:
        data = [t.dict() for t in req.transactions]
        X, cols = preprocess_input(data, encoder=ENCODER, feature_columns=FEATURE_COLUMNS)
        proba = MODEL.predict_proba(X)[:, 1] if hasattr(MODEL, "predict_proba") else None
        pred = MODEL.predict(X).tolist()
        res = []
        for i, p in enumerate(pred):
            res.append({
                "prediction": int(p),
                "probability": float(proba[i]) if proba is not None else None
            })
        return {"results": res, "used_features": cols}
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
