
from pathlib import Path
import pandas as pd

DATA_DIR = Path("data/eicu-collaborative-research-database-demo-2.0")

patient = pd.read_csv(DATA_DIR / "patient.csv.gz")
apache = pd.read_csv(DATA_DIR / "apachePatientResult.csv.gz")

print("\n========== PATIENT DATA ==========")
print("Shape:", patient.shape)
print("Unique ICU stays:", patient["patientunitstayid"].nunique())

print("\nHospital discharge status:")
print(patient["hospitaldischargestatus"].value_counts(dropna=False))

print("\nICU discharge status:")
print(patient["unitdischargestatus"].value_counts(dropna=False))

print("\n========== APACHE DATA ==========")
print("Shape:", apache.shape)

print("\nAPACHE versions:")
print(apache["apacheversion"].value_counts(dropna=False))

print("\nAPACHE score statistics:")
print(apache["apachescore"].describe())

print("\nAcute physiology score statistics:")
print(apache["acutephysiologyscore"].describe())

print("\nActual ICU mortality:")
print(apache["actualicumortality"].value_counts(dropna=False))

print("\nActual hospital mortality:")
print(apache["actualhospitalmortality"].value_counts(dropna=False))

print("\nUnique ICU stays in APACHE:")
print(apache["patientunitstayid"].nunique())

print("\nDuplicate ICU stay records:")
print(apache["patientunitstayid"].duplicated().sum())

print("\nMissing values in APACHE:")
print(apache.isnull().sum())
