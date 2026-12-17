
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import joblib
import pandas as pd
import os
from pathlib import Path

# =====================================
# 1. INITIALIZE APPLICATION
# =====================================

app = FastAPI(
    title="Jeevika ML API",
    description="Academic severity classification model API",
    version="1.0.0"
)
frontend_origins = [origin.strip() for origin in os.getenv("FRONTEND_ORIGINS", "").split(",") if origin.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=frontend_origins,
    allow_origin_regex=r"https?://(?:(?:localhost|127\.0\.0\.1)(?::\d+)?|jeevika-frontend\.onrender\.com)",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# =====================================
# 2. LOAD MODEL
# =====================================

MODEL_DIR = Path(os.getenv("MODEL_DIR", Path(__file__).resolve().parent / "models")).resolve()
model = joblib.load(MODEL_DIR / "jeevika_severity_rf.joblib")

metadata = joblib.load(
    MODEL_DIR / "jeevika_model_metadata.joblib"
)

FEATURES = metadata["features"]

print("Jeevika ML model loaded successfully!")

# =====================================
# 3. INPUT SCHEMA
# =====================================

class PatientInput(BaseModel):

    gender: str
    age: float = Field(gt=0, le=120)
    ethnicity: str
    unittype: str
    unitadmitsource: str

    heartrate_mean: float = Field(gt=0, le=300)
    heartrate_min: float = Field(gt=0, le=300)
    heartrate_max: float = Field(gt=0, le=300)

    sao2_mean: float = Field(ge=0, le=100)
    sao2_min: float = Field(ge=0, le=100)
    sao2_max: float = Field(ge=0, le=100)

    respiration_mean: float = Field(gt=0, le=100)
    respiration_min: float = Field(gt=0, le=100)
    respiration_max: float = Field(gt=0, le=100)


# =====================================
# 4. HEALTH CHECK
# =====================================

@app.get("/")
def home():
    return {
        "message": "Welcome to Jeevika ML API",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "model_loaded": True
    }


# =====================================
# 5. PREDICTION ENDPOINT
# =====================================

@app.post("/predict")
def predict(patient: PatientInput):

    try:

        patient_data = patient.model_dump()

        input_df = pd.DataFrame(
            [patient_data],
            columns=FEATURES
        )

        prediction = model.predict(input_df)[0]

        probabilities = model.predict_proba(input_df)[0]

        probability_results = {
            label: round(float(probability) * 100, 2)
            for label, probability in zip(
                model.classes_,
                probabilities
            )
        }

        return {
            "predicted_category": prediction,
            "class_probabilities": probability_results,
            "model": "Random Forest",
            "disclaimer": (
                "Academic demonstration only. "
                "Not validated for clinical diagnosis or triage."
            )
        }

    except Exception as e:

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )
