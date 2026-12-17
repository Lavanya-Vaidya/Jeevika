
import pandas as pd

from sklearn.model_selection import GroupShuffleSplit
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    accuracy_score,
    f1_score,
    classification_report
)

from xgboost import XGBClassifier

# =====================================
# 1. LOAD DATA
# =====================================

df = pd.read_csv("data/processed/severity_dataset.csv")

X = df.drop(
    columns=["severity", "patientunitstayid", "uniquepid"]
)

y = df["severity"]
groups = df["uniquepid"]

# =====================================
# 2. PREPROCESSING
# =====================================

numeric_features = X.select_dtypes(
    include=["number"]
).columns.tolist()

categorical_features = X.select_dtypes(
    include=["object", "str"]
).columns.tolist()

preprocessor = ColumnTransformer(
    transformers=[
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
    ]
)

# =====================================
# 3. PATIENT-LEVEL SPLIT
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

# XGBoost requires numeric class labels
label_map = {
    "Low": 0,
    "Moderate": 1,
    "High": 2
}

y_train_encoded = y_train.map(label_map)
y_test_encoded = y_test.map(label_map)

# =====================================
# 4. DEFINE MODELS
# =====================================

models = {
    "Random Forest": RandomForestClassifier(
        n_estimators=300,
        max_depth=15,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    ),

    "XGBoost": XGBClassifier(
        n_estimators=300,
        max_depth=4,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        objective="multi:softprob",
        num_class=3,
        eval_metric="mlogloss",
        random_state=42,
        n_jobs=-1
    )
}

# =====================================
# 5. TRAIN AND EVALUATE
# =====================================

results = []

for name, classifier in models.items():

    model = Pipeline([
        ("preprocessor", preprocessor),
        ("classifier", classifier)
    ])

    print(f"\nTraining {name}...")

    if name == "XGBoost":
        model.fit(X_train, y_train_encoded)
        predictions = model.predict(X_test)

        predicted_labels = pd.Series(predictions).map(
            {v: k for k, v in label_map.items()}
        )

    else:
        model.fit(X_train, y_train)
        predicted_labels = model.predict(X_test)

    accuracy = accuracy_score(y_test, predicted_labels)

    macro_f1 = f1_score(
        y_test,
        predicted_labels,
        average="macro"
    )

    results.append({
        "Model": name,
        "Accuracy": accuracy,
        "Macro F1": macro_f1
    })

    print("Accuracy:", accuracy)
    print("Macro F1:", macro_f1)

    print("\nClassification Report:")
    print(classification_report(
        y_test,
        predicted_labels,
        zero_division=0
    ))

# =====================================
# 6. FINAL COMPARISON
# =====================================

results_df = pd.DataFrame(results)

print("\n========== MODEL COMPARISON ==========")
print(results_df.to_string(index=False))
