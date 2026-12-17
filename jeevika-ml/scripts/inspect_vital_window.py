
from pathlib import Path
import pandas as pd

DATA_DIR = Path("data/eicu-collaborative-research-database-demo-2.0")

vitals = pd.read_csv(DATA_DIR / "vitalPeriodic.csv.gz")

print("\n========== OBSERVATION OFFSET ==========")
print(vitals["observationoffset"].describe())

print("\nMinimum offset:", vitals["observationoffset"].min())
print("Maximum offset:", vitals["observationoffset"].max())

# Inspect how many observations fall in the first 6 hours
first_six_hours = vitals[
    (vitals["observationoffset"] >= 0) &
    (vitals["observationoffset"] <= 360)
].copy()

print("\n========== FIRST SIX HOURS ==========")
print("Total observations:", len(first_six_hours))

print(
    "Unique ICU stays with observations:",
    first_six_hours["patientunitstayid"].nunique()
)

print("\n========== MEASUREMENT AVAILABILITY ==========")

measurements = [
    "temperature",
    "sao2",
    "heartrate",
    "respiration",
    "systemicsystolic",
    "systemicdiastolic",
    "systemicmean"
]

for col in measurements:
    print(
        col,
        "| Available:",
        first_six_hours[col].notna().sum(),
        "| Missing:",
        first_six_hours[col].isna().sum()
    )

print("\n========== OBSERVATIONS PER ICU STAY ==========")

counts = first_six_hours.groupby(
    "patientunitstayid"
).size()

print(counts.describe())

print("\nStays with at least one observation:", len(counts))
print("Stays with 5+ observations:", (counts >= 5).sum())
print("Stays with 10+ observations:", (counts >= 10).sum())
