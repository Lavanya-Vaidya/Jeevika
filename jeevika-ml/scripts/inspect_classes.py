
from pathlib import Path
import pandas as pd

DATA_DIR = Path("data/eicu-collaborative-research-database-demo-2.0")

patient = pd.read_csv(DATA_DIR / "patient.csv.gz")
apache = pd.read_csv(DATA_DIR / "apachePatientResult.csv.gz")
vitals = pd.read_csv(DATA_DIR / "vitalPeriodic.csv.gz")

# Select APACHE IVa
apache = apache[apache["apacheversion"] == "IVa"].copy()

# Remove invalid target records
apache = apache[apache["apachescore"] >= 0].copy()

# Create provisional severity labels
def classify_severity(score):
    if score <= 40:
        return "Low"
    elif score <= 70:
        return "Moderate"
    else:
        return "High"

apache["severity"] = apache["apachescore"].apply(classify_severity)

print("\n========== SEVERITY CLASS DISTRIBUTION ==========")
print(apache["severity"].value_counts())
print("\nPercentage:")
print(apache["severity"].value_counts(normalize=True) * 100)

print("\n========== MERGED PATIENT DATA ==========")
merged = patient.merge(
    apache,
    on="patientunitstayid",
    how="inner"
)

print("Merged shape:", merged.shape)
print("\nPatient columns:")
print(patient.columns.tolist())

print("\n========== VITAL PERIODIC DATA ==========")
print("Shape:", vitals.shape)
print("\nVital columns:")
print(vitals.columns.tolist())

print("\nMissing values in vital measurements:")
print(vitals.isnull().sum())
