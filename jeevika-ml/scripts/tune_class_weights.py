
import pandas as pd

from sklearn.model_selection import (
    GroupShuffleSplit,
    StratifiedGroupKFold,
    GridSearchCV
)

from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder
from sklearn.ensemble import RandomForestClassifier

from sklearn.metrics import (
    classification_report,
    accuracy_score,
    f1_score,
    confusion_matrix
)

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
# 3. GROUP SPLIT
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

groups_train = groups.iloc[train_idx]

# =====================================
# 4. PIPELINE
# =====================================

pipeline = Pipeline([
    ("preprocessor", preprocessor),
    (
        "classifier",
        RandomForestClassifier(
            n_estimators=500,
            max_depth=10,
            max_features="sqrt",
            random_state=42,
            n_jobs=-1
        )
    )
])

# =====================================
# 5. CLASS WEIGHT EXPERIMENTS
# =====================================

weight_options = [
    "balanced",
    "balanced_subsample",
    {
        "Low": 1.0,
        "Moderate": 1.0,
        "High": 1.5
    },
    {
        "Low": 1.0,
        "Moderate": 1.0,
        "High": 2.0
    }
]

param_grid = {
    "classifier__class_weight": weight_options
}

# =====================================
# 6. GROUP-AWARE CV
# =====================================

cv = StratifiedGroupKFold(
    n_splits=5,
    shuffle=True,
    random_state=42
)

search = GridSearchCV(
    pipeline,
    param_grid,
    scoring="f1_macro",
    cv=cv,
    n_jobs=-1,
    verbose=1
)

print("Comparing class weights...")

search.fit(
    X_train,
    y_train,
    groups=groups_train
)

# =====================================
# 7. BEST MODEL
# =====================================

print("\nBest parameters:")
print(search.best_params_)

print("\nBest CV Macro F1:")
print(search.best_score_)

# =====================================
# 8. TEST EVALUATION
# =====================================

best_model = search.best_estimator_

predictions = best_model.predict(X_test)

print("\n========== FINAL TEST RESULTS ==========")

print("Accuracy:", accuracy_score(y_test, predictions))

print(
    "Macro F1:",
    f1_score(y_test, predictions, average="macro")
)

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
