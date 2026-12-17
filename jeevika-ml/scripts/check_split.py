
import pandas as pd

df = pd.read_csv("data/processed/severity_dataset.csv")

print("========== DATASET ==========")
print("Rows:", len(df))
print("Unique ICU stays:", df["patientunitstayid"].nunique())
print("Unique patients:", df["uniquepid"].nunique())

print("\n========== MULTIPLE ICU STAYS ==========")

stays_per_patient = df.groupby("uniquepid")[
    "patientunitstayid"
].nunique()

print(stays_per_patient.describe())

print(
    "\nPatients with multiple ICU stays:",
    (stays_per_patient > 1).sum()
)

print("\n========== DUPLICATE CHECK ==========")
print(
    "Duplicate patient-stay pairs:",
    df.duplicated(
        subset=["uniquepid", "patientunitstayid"]
    ).sum()
)
