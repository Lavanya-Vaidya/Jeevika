
import joblib
import pandas as pd

# =====================================
# 1. LOAD SAVED MODEL
# =====================================

model = joblib.load(
    "models/jeevika_severity_rf.joblib"
)

print("Model loaded successfully!")

# =====================================
# 2. CREATE SAMPLE INPUT
# =====================================

sample = pd.DataFrame([{
    "gender": "Female",
    "age": 45,
    "ethnicity": "Caucasian",
    "unittype": "MICU",
    "unitadmitsource": "Emergency Department",
    "heartrate_mean": 95,
    "heartrate_min": 75,
    "heartrate_max": 120,
    "sao2_mean": 96,
    "sao2_min": 91,
    "sao2_max": 99,
    "respiration_mean": 20,
    "respiration_min": 15,
    "respiration_max": 28
}])

# =====================================
# 3. PREDICT
# =====================================

prediction = model.predict(sample)[0]

probabilities = model.predict_proba(sample)[0]

print("\n========== PREDICTION ==========")

print("Predicted category:", prediction)

print("\nClass probabilities:")

for label, probability in zip(
    model.classes_,
    probabilities
):
    print(f"{label}: {probability * 100:.2f}%")
