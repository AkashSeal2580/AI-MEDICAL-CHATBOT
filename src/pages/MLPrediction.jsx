
import { useState, useEffect } from "react";

import {
  BrainCircuit,
  Activity,
  AlertTriangle,
  CheckCircle,
  Loader2,
  RotateCcw,
  ShieldCheck,
  HeartPulse,
  ClipboardList,
} from "lucide-react";

import {
  predictSymptoms,
  getMLStatus,
} from "../services/api";

import "./MLPrediction.css";

// Initial symptom values
const initialSymptoms = {
  fever: 0,
  cough: 0,
  headache: 0,
  fatigue: 0,
};

// Symptom information
const symptomLabels = [
  {
    key: "fever",
    label: "Fever",
    description: "Are you experiencing fever?",
  },
  {
    key: "cough",
    label: "Cough",
    description: "Are you experiencing a cough?",
  },
  {
    key: "headache",
    label: "Headache",
    description: "Are you experiencing a headache?",
  },
  {
    key: "fatigue",
    label: "Fatigue",
    description: "Are you feeling unusually tired?",
  },
];

// General educational guidance based on selected symptoms
function getHealthRecommendations(symptoms) {
  const recommendations = [];

  if (symptoms.fever === 1) {
    recommendations.push(
      "Rest and monitor your body temperature.",
      "Drink enough water and other fluids to stay hydrated."
    );
  }

  if (symptoms.cough === 1) {
    recommendations.push(
      "Avoid smoke, dust and other respiratory irritants.",
      "Cover your mouth when coughing and maintain good hand hygiene."
    );
  }

  if (symptoms.headache === 1) {
    recommendations.push(
      "Rest in a comfortable, quiet environment.",
      "Maintain hydration and avoid activities that worsen discomfort."
    );
  }

  if (symptoms.fatigue === 1) {
    recommendations.push(
      "Get adequate sleep and avoid strenuous activities.",
      "Eat regular, balanced meals."
    );
  }

  if (recommendations.length === 0) {
    recommendations.push(
      "Continue maintaining a balanced diet, adequate sleep and regular hydration.",
      "Monitor your health if any new symptoms develop."
    );
  }

  return recommendations;
}

export default function MLPrediction() {
  const [symptoms, setSymptoms] = useState(initialSymptoms);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modelStatus, setModelStatus] = useState("checking");

  // Check ML backend status
  useEffect(() => {
    let mounted = true;

    async function checkModel() {
      try {
        const response = await getMLStatus();

        if (mounted) {
          setModelStatus(
            response?.status === "enabled"
              ? "available"
              : "unavailable"
          );
        }
      } catch (err) {
        console.error("ML Status Error:", err);

        if (mounted) {
          setModelStatus("unavailable");
        }
      }
    }

    checkModel();

    return () => {
      mounted = false;
    };
  }, []);

  // Handle symptom selection
  const handleChange = (key, value) => {
    setSymptoms((previous) => ({
      ...previous,
      [key]: value,
    }));

    setResult(null);
    setError("");
  };

  // Run ML prediction
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (modelStatus !== "available") {
      setError("ML service is currently unavailable. Please try again.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await predictSymptoms(symptoms);

      console.log("ML Prediction Response:", response);

      if (response?.success === true && response?.example_class) {
        setResult(response);
      } else {
        setError(
          response?.message ||
          "The ML service did not return a valid demonstration result."
        );
      }
    } catch (err) {
      console.error("ML Prediction Error:", err);

      setError(
        err?.message ||
        "Unable to connect to the ML server. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // Reset form
  const handleReset = () => {
    setSymptoms(initialSymptoms);
    setResult(null);
    setError("");
  };

  const modelAvailable = modelStatus === "available";

  return (
    <div className="ml-page">

      {/* Header */}
      <div className="page-head">
        <div>
          <span className="eyebrow">MACHINE LEARNING MODULE</span>
          <h1>Symptom Prediction</h1>
          <p>
            Explore a machine-learning demonstration using sample symptom data.
          </p>
        </div>

        <div className="ml-status">
          <span
            className={`status-dot ${
              modelAvailable ? "online" : ""
            }`}
          />

          {modelStatus === "checking"
            ? "Checking Model"
            : modelAvailable
              ? "Model Available"
              : "Model Unavailable"}
        </div>
      </div>

      {/* Introduction */}
      <div className="ml-intro panel">
        <div className="ml-intro-icon">
          <BrainCircuit size={32} />
        </div>

        <div>
          <h2>AI-powered ML demonstration</h2>
          <p>
            Select the symptoms below to see how a trained machine-learning
            model processes sample input.
          </p>
        </div>
      </div>

      {/* Main content */}
      <div className="ml-content">

        {/* Symptom form */}
        <section className="panel ml-form-panel">

          <div className="panel-head">
            <div>
              <h2>
                <Activity size={19} />
                {" "}Symptom Information
              </h2>
              <p>Select Yes or No for each symptom.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="ml-symptom-list">
              {symptomLabels.map((symptom) => (
                <div className="ml-symptom" key={symptom.key}>

                  <div>
                    <b>{symptom.label}</b>
                    <small>{symptom.description}</small>
                  </div>

                  <div className="ml-options">
                    <button
                      type="button"
                      className={
                        symptoms[symptom.key] === 1 ? "selected" : ""
                      }
                      onClick={() => handleChange(symptom.key, 1)}
                    >
                      Yes
                    </button>

                    <button
                      type="button"
                      className={
                        symptoms[symptom.key] === 0 ? "selected" : ""
                      }
                      onClick={() => handleChange(symptom.key, 0)}
                    >
                      No
                    </button>
                  </div>

                </div>
              ))}
            </div>

            {/* Error */}
            {error && (
              <div className="ml-error">
                <AlertTriangle size={18} />
                <span>{error}</span>
              </div>
            )}

            {/* Actions */}
            <div className="ml-actions">

              <button
                type="button"
                className="secondary-btn"
                onClick={handleReset}
                disabled={loading}
              >
                <RotateCcw size={17} />
                Reset
              </button>

              <button
                type="submit"
                className="primary-btn"
                disabled={loading || !modelAvailable}
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <BrainCircuit size={18} />
                    Run ML Prediction
                  </>
                )}
              </button>

            </div>
          </form>
        </section>

        {/* Result panel */}
        <section className="panel ml-result-panel">

          <div className="panel-head">
            <div>
              <h2>Prediction Result</h2>
              <p>Machine-learning model output</p>
            </div>
          </div>

          {loading ? (
            <div className="ml-empty">
              <Loader2 size={42} className="spin" />
              <h3>Processing your inputs...</h3>
              <p>Please wait while the model generates its output.</p>
            </div>
          ) : result ? (
            <div className="ml-result">

              <div className="ml-result-icon">
                <CheckCircle size={32} />
              </div>

              <span className="eyebrow">SAMPLE MODEL OUTPUT</span>

              <h2>{result.example_class}</h2>

              <p>
                Your sample inputs have been processed successfully.
              </p>

              {/* Selected symptoms */}
              <div className="ml-breakdown">
                <h3>
                  <ClipboardList size={18} />
                  {" "}Selected Symptom Inputs
                </h3>

                {symptomLabels.map((symptom) => (
                  <div
                    className="ml-breakdown-item"
                    key={symptom.key}
                  >
                    <span>{symptom.label}</span>
                    <strong>
                      {symptoms[symptom.key] === 1 ? "Yes" : "No"}
                    </strong>
                  </div>
                ))}
              </div>

              {/* Health recommendations */}
              <div className="ml-recommendations">
                <h3>
                  <HeartPulse size={20} />
                  {" "}Health Recommendations
                </h3>

                <p>
                  General educational guidance based on your selected inputs:
                </p>

                <ul>
                  {getHealthRecommendations(symptoms).map(
                    (recommendation, index) => (
                      <li key={index}>{recommendation}</li>
                    )
                  )}
                </ul>

                <div className="ml-guidance-warning">
                  This is general educational guidance, not a medical
                  diagnosis or treatment plan.
                </div>
              </div>

              {/* Urgent warning */}
              <div className="ml-urgent-notice">
                <strong>When to seek medical help</strong>

                <p>
                  Seek urgent medical attention for difficulty breathing,
                  chest pain, confusion, or severe weakness.
                </p>

                <p>
                  Contact a healthcare professional if symptoms persist,
                  worsen, or cause concern.
                </p>
              </div>

              {/* Model notice */}
              <div className="ml-result-notice">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>{result.notice}</span>
              </div>

            </div>
          ) : (
            <div className="ml-empty">
              <BrainCircuit size={48} />
              <h3>No prediction yet</h3>
              <p>
                Select your sample inputs and click Run ML Prediction.
              </p>
            </div>
          )}

        </section>
      </div>

      {/* Medical disclaimer */}
      <div className="medical-notice">
        <AlertTriangle size={21} />

        <div>
          <b>Important medical disclaimer</b>
          <p>
            This module uses a fabricated synthetic dataset for software
            demonstration only. Its output is not a medical diagnosis,
            clinically validated prediction, or medical risk assessment.
            The recommendations are general educational guidance and
            should not replace professional medical advice.
          </p>
        </div>
      </div>

    </div>
  );
}
