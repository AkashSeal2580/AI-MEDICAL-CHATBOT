import os
import joblib
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

# Find the current ML folder
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

DATASET_PATH = os.path.join(BASE_DIR, "symptom_dataset.csv")
MODEL_PATH = os.path.join(BASE_DIR, "symptom_model.joblib")

# Load the synthetic dataset
data = pd.read_csv(DATASET_PATH)

# Features and target
# Breathing difficulty is deliberately excluded.
X = data[["fever", "cough", "headache", "fatigue"]]
y = data["example_class"]

# Split the dataset
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.25, random_state=42, stratify=y
)

# Train model
model = RandomForestClassifier(n_estimators=100, random_state=42)

model.fit(X_train, y_train)

# Evaluate model
predictions = model.predict(X_test)

print("Synthetic demo model training completed!")
print("Test accuracy:", accuracy_score(y_test, predictions))
print("\nClassification Report:")
print(classification_report(y_test, predictions, zero_division=0))

# Save model
joblib.dump(model, MODEL_PATH)

print("\nModel saved at:", MODEL_PATH)
print("WARNING: Synthetic demonstration only. Not for medical use.")
