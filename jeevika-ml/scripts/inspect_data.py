
from pathlib import Path
import pandas as pd

DATA_DIR = Path("data/eicu-collaborative-research-database-demo-2.0")

files = [
    "patient.csv.gz",
    "apachePatientResult.csv.gz",
    "apacheApsVar.csv.gz",
    "apachePredVar.csv.gz",
    "vitalPeriodic.csv.gz",
    "vitalAperiodic.csv.gz",
    "admissionDx.csv.gz",
    "lab.csv.gz"
]

for filename in files:
    path = DATA_DIR / filename

    print("\n" + "=" * 70)

    if not path.exists():
        print("MISSING:", filename)
        continue

    df = pd.read_csv(path, nrows=5)

    print("TABLE:", filename)
    print("COLUMNS:", df.columns.tolist())
    print("\nSAMPLE DATA:")
    print(df.head(3).to_string(index=False))
