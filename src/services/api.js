
import axios from "axios";

// ============================================================
// API CONFIGURATION
// ============================================================

export const BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

const api = axios.create({
  baseURL: BASE,
  timeout: 60000,
  headers: {
    Accept: "application/json",
  },
});

// ============================================================
// COMMON ERROR HANDLER
// ============================================================

function handleApiError(error) {
  if (error.response) {
    const message =
      error.response.data?.detail ||
      error.response.data?.message ||
      "Server error occurred.";

    throw new Error(
      typeof message === "string" ? message : JSON.stringify(message)
    );
  }

  if (error.request) {
    throw new Error(
      "Cannot connect to the backend server. Check whether FastAPI is running."
    );
  }

  throw error;
}

// ============================================================
// CHAT API
// ============================================================

export async function sendChatMessage(payload) {
  try {
    if (!payload || typeof payload.message !== "string") {
      throw new Error("A valid chat message is required.");
    }

    const requestBody = {
      message: payload.message.trim(),
      history: Array.isArray(payload.history)
        ? payload.history
        : [],
    };

    if (!requestBody.message) {
      throw new Error("Please enter a message.");
    }

    const { data } = await api.post("/chat", requestBody);

    return data;
  } catch (error) {
    handleApiError(error);
  }
}

// ============================================================
// MACHINE LEARNING API
// ============================================================

export async function predictSymptoms(symptoms) {
  try {
    const { data } = await api.post("/ml/predict", symptoms);
    return data;
  } catch (error) {
    handleApiError(error);
  }
}

export async function getMLStatus() {
  try {
    const { data } = await api.get("/ml/status");
    return data;
  } catch (error) {
    handleApiError(error);
  }
}

// ============================================================
// IMAGE ANALYSIS API
// ============================================================

export async function analyzeImage(formData) {
  try {
    const { data } = await api.post("/analyze-image", formData);
    return data;
  } catch (error) {
    handleApiError(error);
  }
}

export async function analyzeMedicalImage(formData) {
  return analyzeImage(formData);
}

// ============================================================
// VOICE ASSISTANT API
// ============================================================

export async function sendVoiceMessage(formData) {
  try {
    const { data } = await api.post("/voice-assistant", formData);
    return data;
  } catch (error) {
    handleApiError(error);
  }
}

export async function sendVoice(formData) {
  return sendVoiceMessage(formData);
}

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default api;
