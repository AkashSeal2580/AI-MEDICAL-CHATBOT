
import axios from "axios";

// ============================================================
// API CONFIGURATION
// ============================================================

// FastAPI base URL
// Production: https://medical-backend-roea.onrender.com/api
// Local:      http://localhost:8000/api

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:8000/api"
).replace(/\/+$/, "");

// Spring Boot authentication is handled separately.
// Do not use the FastAPI URL for authentication.

export const BASE = API_BASE_URL;

// ============================================================
// AXIOS INSTANCE
// ============================================================

const api = axios.create({
  baseURL: BASE,
  timeout: 120000,
  headers: {
    Accept: "application/json",
  },
});

// ============================================================
// REQUEST INTERCEPTOR
// ============================================================

api.interceptors.request.use(
  (config) => {
    console.log(
      "[MedAI API] Request:",
      config.method?.toUpperCase(),
      `${config.baseURL}${config.url}`
    );

    return config;
  },
  (error) => Promise.reject(error)
);

// ============================================================
// RESPONSE INTERCEPTOR
// ============================================================

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("[MedAI API Error]", {
      message: error.message,
      url: error.config?.url,
      baseURL: error.config?.baseURL,
      status: error.response?.status,
      response: error.response?.data,
    });

    return Promise.reject(error);
  }
);

// ============================================================
// COMMON ERROR HANDLER
// ============================================================

function handleApiError(error) {
  if (error instanceof Error && !axios.isAxiosError(error)) {
    throw error;
  }

  if (error.response) {
    const message =
      error.response.data?.detail ||
      error.response.data?.message ||
      error.response.data?.error ||
      `Server error: ${error.response.status}`;

    throw new Error(
      typeof message === "string"
        ? message
        : JSON.stringify(message)
    );
  }

  if (error.request) {
    if (error.code === "ECONNABORTED") {
      throw new Error(
        "The AI server took too long to respond. Please try again."
      );
    }

    throw new Error(
      "Cannot connect to the FastAPI server. Check the backend URL, CORS configuration, and Render service status."
    );
  }

  throw new Error(error.message || "Unexpected API error.");
}

// ============================================================
// COMMON POST HELPER
// ============================================================

async function postRequest(endpoint, payload, config = {}) {
  try {
    const response = await api.post(
      endpoint,
      payload,
      config
    );

    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

// ============================================================
// COMMON GET HELPER
// ============================================================

async function getRequest(endpoint, config = {}) {
  try {
    const response = await api.get(endpoint, config);
    return response.data;
  } catch (error) {
    handleApiError(error);
  }
}

// ============================================================
// CHAT API
// ============================================================

export async function sendChatMessage(payload) {
  if (!payload || typeof payload.message !== "string") {
    throw new Error("A valid chat message is required.");
  }

  const message = payload.message.trim();

  if (!message) {
    throw new Error("Please enter a message.");
  }

  const requestBody = {
    message,
    history: Array.isArray(payload.history)
      ? payload.history
      : [],
  };

  return postRequest("/chat", requestBody);
}

// ============================================================
// MACHINE LEARNING API
// ============================================================

export async function predictSymptoms(symptoms) {
  if (!symptoms) {
    throw new Error("Symptoms are required.");
  }

  return postRequest("/ml/predict", symptoms);
}

export async function getMLStatus() {
  return getRequest("/ml/status");
}

// ============================================================
// IMAGE ANALYSIS API
// ============================================================

export async function analyzeImage(formData) {
  if (!(formData instanceof FormData)) {
    throw new Error("Image data must be provided as FormData.");
  }

  return postRequest("/analyze-image", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

export async function analyzeMedicalImage(formData) {
  return analyzeImage(formData);
}

// ============================================================
// VOICE ASSISTANT API
// ============================================================

export async function sendVoiceMessage(formData) {
  if (!(formData instanceof FormData)) {
    throw new Error("Voice data must be provided as FormData.");
  }

  return postRequest("/voice-assistant", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
}

export async function sendVoice(formData) {
  return sendVoiceMessage(formData);
}

// ============================================================
// HEALTH CHECK
// ============================================================

export async function checkBackendHealth() {
  return getRequest("/health");
}

// ============================================================
// DEFAULT EXPORT
// ============================================================

export default api;
