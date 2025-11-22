# model_utils.py
import os
import pickle
import json
import numpy as np
import pandas as pd
from typing import Dict

BASE_DIR = os.path.dirname(__file__)

# Change this to the actual filename if different
MODEL_PATH = os.path.join(BASE_DIR, "xgb_model.pkl")
ENCODER_PATH = os.path.join(BASE_DIR, "encoder.pkl")
FEATURES_JSON = os.path.join(BASE_DIR, "feature_columns.json")

# Define expected numeric features used by model. Edit to match your training features exactly.
# Example based on PaySim typical features:
EXPECTED_NUMERIC = [
    "step",
    "amount",
    "oldbalanceOrg",
    "newbalanceOrig",
    "oldbalanceDest",
    "newbalanceDest",
    # add more numeric features if your model used them
]

# Example categorical 'type' values found in dataset:
KNOWN_TYPES = ["PAYMENT", "TRANSFER", "CASH_OUT", "DEBIT", "CASH_IN"]

def load_model():
    if not os.path.exists(MODEL_PATH):
        raise FileNotFoundError(f"Model file not found at {MODEL_PATH}")
    with open(MODEL_PATH, "rb") as f:
        model = pickle.load(f)
    return model

# optional: load encoder or feature list if you saved them during training
def load_optional_objects():
    encoder = None
    feature_columns = None
    if os.path.exists(ENCODER_PATH) and os.path.getsize(ENCODER_PATH) > 5:
      with open(ENCODER_PATH, "rb") as f:
        encoder = pickle.load(f)

    feature_columns = None
    if os.path.exists(FEATURES_JSON) and os.path.getsize(FEATURES_JSON) > 5:
      with open(FEATURES_JSON, "r") as f:
        feature_columns = json.load(f)

    return encoder, feature_columns

# Minimal safe preprocessing: accept either single dict (one transaction) or list
def preprocess_input(data, encoder=None, feature_columns=None):
    """
    data: dict or list of dicts with keys like:
      {'step':1, 'type':'PAYMENT', 'amount':100.0, 'oldbalanceOrg':0.0, 'newbalanceOrig':0.0, ...}
    Returns numpy array shaped (n_samples, n_features) ready for model.predict.
    """
    df = pd.DataFrame(data if isinstance(data, list) else [data])

    # Ensure numeric columns exist
    for col in EXPECTED_NUMERIC:
        if col not in df.columns:
            df[col] = 0.0
    # Ensure type exists
    if "type" not in df.columns:
        df["type"] = "PAYMENT"

    # Strip strings
    df["type"] = df["type"].astype(str).str.strip().str.upper()

    # If you have a saved encoder, use it
    if encoder is not None:
        try:
            type_encoded = encoder.transform(df[["type"]])
            # encoder.transform may return sparse or 2D arr
            type_df = pd.DataFrame(type_encoded, index=df.index)
        except Exception:
            # fallback to manual label-encode
            df["type_code"] = df["type"].apply(lambda x: KNOWN_TYPES.index(x) if x in KNOWN_TYPES else -1)
            type_df = df[["type_code"]]
    else:
        # simple label encoding fallback
        df["type_code"] = df["type"].apply(lambda x: KNOWN_TYPES.index(x) if x in KNOWN_TYPES else -1)
        type_df = df[["type_code"]]

    # Combine numeric features and encoded type
    X = df[EXPECTED_NUMERIC].astype(float).reset_index(drop=True)
    X = pd.concat([X, type_df.reset_index(drop=True)], axis=1)

    # If you have saved feature_columns (ordered list), align to it
    if feature_columns:
        # add missing columns as zeros
        for col in feature_columns:
            if col not in X.columns:
                X[col] = 0.0
        # drop extra cols not in feature_columns
        X = X[feature_columns]
    else:
        # otherwise, sort columns to deterministic order
        X = X.reindex(sorted(X.columns), axis=1)

    return X.values, list(X.columns)
