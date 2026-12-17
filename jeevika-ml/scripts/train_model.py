from sklearn.inspection import permutation_importance
import pandas as pd
import numpy as np

from sklearn.model_selection import GroupShuffleSplit
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    classification_report,
    confusion_matrix,
    accuracy_score,
    f1_score
)

# =====================================
# 1. LOAD DATASET
# =====================================

df = pd.read_csv("data/processed/severity_dataset.csv")

print("Dataset shape:", df.shape)

# =====================================
# 2. SEPARATE FEATURES AND TARGET
# =====================================

target = "severity"

X = df.drop(
    columns=["severity", "patientunitstayid", "uniquepid"]
)

# Keep only physiological measurements
vital_features = [
    "heartrate_mean",
    "heartrate_min",
    "heartrate_max",
    "sao2_mean",
    "sao2_min",
    "sao2_max",
    "respiration_mean",
    "respiration_min",
    "respiration_max"
]

X = X[vital_features]

y = df[target]
groups = df["uniquepid"]

# =====================================
# 3. IDENTIFY COLUMN TYPES
# =====================================

numeric_features = X.select_dtypes(
    include=["int64", "float64"]
).columns.tolist()

categorical_features = X.select_dtypes(
    include=["object", "str"]
).columns.tolist()

print("\nNumeric features:", numeric_features)
print("Categorical features:", categorical_features)

# =====================================
# 4. PREPROCESSING
# =====================================

numeric_transformer = Pipeline(
    steps=[
        ("imputer", SimpleImputer(strategy="median"))
    ]
)

categorical_transformer = Pipeline(
    steps=[
        ("imputer", SimpleImputer(strategy="most_frequent")),
        ("encoder", OneHotEncoder(handle_unknown="ignore"))
    ]
)

preprocessor = ColumnTransformer(
    transformers=[
        ("num", numeric_transformer, numeric_features),
        ("cat", categorical_transformer, categorical_features)
    ]
)

# =====================================
# 5. PATIENT-LEVEL TRAIN TEST SPLIT
# =====================================

splitter = GroupShuffleSplit(
    n_splits=1,
    test_size=0.2,
    random_state=42
)

train_idx, test_idx = next(
    splitter.split(X, y, groups=groups)
)

X_train = X.iloc[train_idx]
X_test = X.iloc[test_idx]

y_train = y.iloc[train_idx]
y_test = y.iloc[test_idx]

print("\nTraining samples:", len(X_train))
print("Testing samples:", len(X_test))

print(
    "Patients in training:",
    groups.iloc[train_idx].nunique()
)

print(
    "Patients in testing:",
    groups.iloc[test_idx].nunique()
)

# =====================================
# 6. RANDOM FOREST MODEL
# =====================================

model = Pipeline(
    steps=[
        ("preprocessor", preprocessor),
        (
            "classifier",
            RandomForestClassifier(
                n_estimators=300,
                max_depth=15,
                class_weight="balanced",
                random_state=42,
                n_jobs=-1
            )
        )
    ]
)

# =====================================
# 7. TRAIN
# =====================================

print("\nTraining Random Forest...")

model.fit(X_train, y_train)

print("Training completed!")

# =====================================
# 8. EVALUATE
# =====================================

predictions = model.predict(X_test)

print("\n========== MODEL RESULTS ==========")

print("Accuracy:", accuracy_score(y_test, predictions))

print("Macro F1 Score:", f1_score(
    y_test,
    predictions,
    average="macro"
))

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    zero_division=0
))

print("\nConfusion Matrix:")
print(confusion_matrix(
    y_test,
    predictions,
    labels=["Low", "Moderate", "High"]
))
# =====================================
# 9. FEATURE IMPORTANCE
# =====================================

print("\n========== FEATURE IMPORTANCE ==========")

result = permutation_importance(
    model,
    X_test,
    y_test,
    n_repeats=10,
    random_state=42,
    scoring="f1_macro",
    n_jobs=-1
)

importance_df = pd.DataFrame({
    "Feature": X.columns,
    "Importance": result.importances_mean
})

importance_df = importance_df.sort_values(
    by="Importance",
    ascending=False
)

print(importance_df.to_string(index=False))
print("\nLabel order: Low, Moderate, High")
