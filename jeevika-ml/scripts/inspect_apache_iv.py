
from pathlib import Path
import pandas as pd

DATA_DIR = Path("data/eicu-collaborative-research-database-demo-2.0")

patient = pd.read_csv(DATA_DIR / "patient.csv.gz")
apache = pd.read_csv(DATA_DIR / "apachePatientResult.csv.gz")

# Keep one consistent APACHE version
apache_iv = apache[
    apache["apacheversion"] == "IVa"
].copy()

print("\n========== APACHE IVa ==========")
print("Shape:", apache_iv.shape)
print("Unique ICU stays:", apache_iv["patientunitstayid"].nunique())

print("\nInvalid APACHE scores (-1):")
print((apache_iv["apachescore"] == -1).sum())

print("\nInvalid acute physiology scores (-1):")
print((apache_iv["acutephysiologyscore"] == -1).sum())

print("\nAPACHE score statistics:")
print(apache_iv["apachescore"].describe())

print("\nAPACHE score distribution:")
print(apache_iv["apachescore"].value_counts(
    bins=10, sort=False
))

print("\nActual ICU mortality:")
print(apache_iv["actualicumortality"].value_counts())

print("\nActual hospital mortality:")
print(apache_iv["actualhospitalmortality"].value_counts())

print("\n========== MATCHING PATIENT RECORDS ==========")

merged = patient.merge(
    apache_iv,
    on="patientunitstayid",
    how="left"
)

print("Total patient records:", len(merged))
print("Records with APACHE IVa:", merged["apachescore"].notna().sum())
print("Records without APACHE IVa:", merged["apachescore"].isna().sum())

print("\nMissing APACHE IVa records:")
print(
    merged.loc[
        merged["apachescore"].isna(),
        ["patientunitstayid", "age", "gender", "unittype"]
    ].head(10)
)
