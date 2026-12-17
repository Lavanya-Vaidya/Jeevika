
import os
import joblib
import pandas as pd

from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestClassifier

# =====================================
# 1. LOAD DATA
# =====================================

df = pd.read_csv("data/processed/severity_dataset.csv")

X = df.drop(
    columns=["severity", "patientunitstayid", "uniquepid"]
)

y = df["severity"]

# =====================================
# 2. IDENTIFY FEATURES
# =====================================

numeric_features = X.select_dtypes(
    include=["number"]
).columns.tolist()

categorical_features = X.select_dtypes(
    include=["object", "str"]
).columns.tolist()

# =====================================
# 3. PREPROCESSING
# =====================================

preprocessor = ColumnTransformer([
    (
        "num",
        SimpleImputer(strategy="median"),
        numeric_features
    ),
    (
        "cat",
        Pipeline([
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore"))
        ]),
        categorical_features
    )
])

# =====================================
# 4. FINAL RANDOM FOREST
# =====================================

model = Pipeline([
    ("preprocessor", preprocessor),
    (
        "classifier",
        RandomForestClassifier(
            n_estimators=500,
            max_depth=10,
            max_features="sqrt",
            min_samples_split=2,
            min_samples_leaf=1,
            class_weight="balanced",
            random_state=42,
            n_jobs=-1
        )
    )
])

# =====================================
# 5. TRAIN ON FULL DATASET
# =====================================

print("Training final model on all available data...")

model.fit(X, y)

# =====================================
# 6. SAVE MODEL
# =====================================

os.makedirs("models", exist_ok=True)

joblib.dump(
    model,
    "models/jeevika_severity_rf.joblib"
)

# Save feature information
metadata = {
    "features": X.columns.tolist(),
    "numeric_features": numeric_features,
    "categorical_features": categorical_features,
    "classes": model.classes_.tolist(),
    "algorithm": "Random Forest",
    "n_estimators": 500,
    "max_depth": 10,
    "class_weight": "balanced",
    "target": "APACHE IVa-derived project severity category",
    "validation_accuracy": 0.551136,
    "validation_macro_f1": 0.547260
}

joblib.dump(
    metadata,
    "models/jeevika_model_metadata.joblib"
)

print("\nModel saved successfully!")
print("Location: models/jeevika_severity_rf.joblib")

print("\nClasses:", model.classes_)
print("Features:", len(X.columns))
