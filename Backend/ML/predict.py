import os
import joblib
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "symptom_model.joblib")

# Load the trained model
model = joblib.load(MODEL_PATH)


def predict_example(fever, cough, headache, fatigue):

    symptoms = pd.DataFrame(
        [
            {
                "fever": int(fever),
                "cough": int(cough),
                "headache": int(headache),
                "fatigue": int(fatigue),
            }
        ]
    )

    result = model.predict(symptoms)[0]

    return {
        "success": True,
        "example_class": str(result),
        "notice": (
            "Synthetic ML demonstration only. "
            "This result is not a diagnosis or medical risk assessment."
        ),
    }
