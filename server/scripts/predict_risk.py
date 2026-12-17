#!/usr/bin/env python3
"""
ML Risk Prediction Script (called by Node.js)
Reads risk_model.pkl, accepts JSON input via stdin, outputs JSON to stdout.
Usage: echo '{"age":45,...}' | python predict_risk.py
"""

import sys
import json
import pickle
import math
import os
from pathlib import Path

def load_model():
    script_dir = Path(__file__).resolve().parent
    models_dir = Path(os.environ.get("MODEL_DIR", script_dir.parent / "models")).resolve()
    model_path = models_dir / "risk_model.pkl"
    scaler_path = models_dir / "risk_scaler.pkl"
    if not model_path.exists() or not scaler_path.exists():
        return None, None
    meta_path = models_dir / "risk_meta.json"
    if not meta_path.exists():
        return None, None
    with open(meta_path, "r") as f:
        metadata = json.load(f)
    if metadata.get("features") != FEATURES:
        return None, None
    with open(model_path, "rb") as f:
        clf = pickle.load(f)
    with open(scaler_path, "rb") as f:
        scaler = pickle.load(f)
    if getattr(clf, "n_features_in_", None) != len(FEATURES) or getattr(scaler, "n_features_in_", None) != len(FEATURES):
        return None, None
    return clf, scaler

FEATURES = [
    "age", "gender_female", "gender_male", "gender_other",
    "pregnant", "systolicBP", "diastolicBP", "bloodSugar",
    "temperature", "spo2", "heartRate", "fever", "cough", "breathlessness",
    "symptomDuration"
]

def parse_input(data):
    g = (data.get("gender") or "female").lower()
    if g not in ("female", "male", "other"):
        raise ValueError("Invalid gender")
    def number(key, default):
        value = data.get(key, default)
        if isinstance(value, bool):
            raise ValueError("Invalid numeric feature")
        value = float(value)
        if not math.isfinite(value):
            raise ValueError("Invalid numeric feature")
        return value
    def boolean(key):
        value = data.get(key, False)
        if not isinstance(value, bool):
            raise ValueError("Invalid boolean feature")
        return value
    gf = 1 if g == "female" else 0
    gm = 1 if g == "male" else 0
    go = 1 if g == "other" else 0
    return [
        number("age", 30),
        float(gf), float(gm), float(go),
        1.0 if boolean("pregnant") else 0.0,
        number("systolicBP", 120), number("diastolicBP", 80),
        number("bloodSugar", 100), number("temperature", 37),
        number("spo2", 97), number("heartRate", 80),
        1.0 if boolean("fever") else 0.0,
        1.0 if boolean("cough") else 0.0,
        1.0 if boolean("breathlessness") else 0.0,
        number("symptomDuration", 1),
    ]

def main():
    try:
        inp = json.load(sys.stdin)
    except json.JSONDecodeError:
        print(json.dumps({"error": "Invalid JSON input"}))
        sys.exit(1)

    if not isinstance(inp, dict):
        print(json.dumps({"error": "Input must be an object"}))
        sys.exit(1)
    clf, scaler = load_model()
    if clf is None or scaler is None:
        print(json.dumps({"error": "compatible_model_unavailable"}))
        sys.exit(2)

    vec = parse_input(inp)
    X = [vec]
    X_scaled = scaler.transform(X)
    proba = clf.predict_proba(X_scaled)[0]
    pred_class = int(clf.classes_[int(proba.argmax())])
    cat = "Red" if pred_class == 1 else "Green"
    imp = list(zip(FEATURES, clf.feature_importances_.tolist()))
    imp.sort(key=lambda x: -x[1])
    top3 = [{"feature": f, "importance": round(i, 3)} for f, i in imp[:3]]

    out = {
        # Existing RandomForest probabilities are not calibrated; don't expose them as confidence.
        "riskProbability": None,
        "riskCategory": cat,
        "topFeatures": top3,
        "warning": "Model output is a screening aid, not a diagnosis. Confidence is not calibrated.",
    }
    print(json.dumps(out))

if __name__ == "__main__":
    main()
