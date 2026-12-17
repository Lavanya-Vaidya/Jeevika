
from pathlib import Path
import pandas as pd

DATA_DIR = Path("data/eicu-collaborative-research-database-demo-2.0")
OUTPUT_DIR = Path("data/processed")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# Load data
patient = pd.read_csv(DATA_DIR / "patient.csv.gz")
apache = pd.read_csv(DATA_DIR / "apachePatientResult.csv.gz")
vitals = pd.read_csv(DATA_DIR / "vitalPeriodic.csv.gz")

# --------------------------------------------------
# 1. Prepare target labels
# --------------------------------------------------

apache = apache[
    apache["apacheversion"] == "IVa"
].copy()

# Remove invalid APACHE scores
apache = apache[apache["apachescore"] >= 0].copy()

def classify_severity(score):
    if score <= 40:
        return "Low"
    elif score <= 70:
        return "Moderate"
    else:
        return "High"

apache["severity"] = apache["apachescore"].apply(
    classify_severity
)

# Keep only target and patient ID
labels = apache[
    ["patientunitstayid", "severity"]
].copy()

# --------------------------------------------------
# 2. Select first six hours of vital observations
# --------------------------------------------------

vitals = vitals[
    (vitals["observationoffset"] >= 0) &
    (vitals["observationoffset"] <= 360)
].copy()

selected_vitals = [
    "heartrate",
    "sao2",
    "respiration"
]

# Aggregate measurements per ICU stay
vital_features = vitals.groupby(
    "patientunitstayid"
)[selected_vitals].agg(
    ["mean", "min", "max"]
)

# Flatten column names
vital_features.columns = [
    f"{column}_{stat}"
    for column, stat in vital_features.columns
]

vital_features = vital_features.reset_index()

# --------------------------------------------------
# 3. Select patient demographic features
# --------------------------------------------------

patient_features = patient[
    [
        "patientunitstayid",
        "uniquepid",
        "gender",
        "age",
        "ethnicity",
        "unittype",
        "unitadmitsource"
    ]
].copy()

# Convert age to numeric.
# The dataset contains values such as "> 89".
patient_features["age"] = (
    patient_features["age"]
    .astype(str)
    .str.replace(">", "", regex=False)
    .str.strip()
)

patient_features["age"] = pd.to_numeric(
    patient_features["age"],
    errors="coerce"
)

# --------------------------------------------------
# 4. Merge everything
# --------------------------------------------------

dataset = labels.merge(
    patient_features,
    on="patientunitstayid",
    how="inner"
)

dataset = dataset.merge(
    vital_features,
    on="patientunitstayid",
    how="inner"
)

# --------------------------------------------------
# 5. Save dataset
# --------------------------------------------------

output_path = OUTPUT_DIR / "severity_dataset.csv"

dataset.to_csv(output_path, index=False)

print("\n========== FINAL DATASET ==========")
print("Shape:", dataset.shape)

print("\nSeverity distribution:")
print(dataset["severity"].value_counts())

print("\nMissing values:")
print(dataset.isnull().sum())

print("\nSample:")
print(dataset.head())

print("\nSaved to:", output_path)
