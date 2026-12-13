
import axios from "axios";

// ============================================================
// AUTHENTICATION API CONFIGURATION
// ============================================================

const AUTH_BASE = (
  import.meta.env.VITE_AUTH_API_BASE_URL ||
  "http://localhost:8081/api"
).replace(/\/+$/, "");

const authApi = axios.create({
  baseURL: AUTH_BASE,
  timeout: 150000, // 150 seconds for Render cold start
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// ============================================================
// COMMON ERROR HANDLER
// ============================================================

export function getAuthError(error) {
  if (error.response) {
    const data = error.response.data;

    if (typeof data === "string") return data;

    return (
      data?.detail ||
      data?.message ||
      data?.error ||
      `Authentication failed (${error.response.status}).`
    );
  }

  if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
    return "Authentication server is taking too long to respond. Please try again.";
  }

  if (error.request) {
    return "Cannot reach the authentication server. Please check your internet connection or try again shortly.";
  }

  return error.message || "Something went wrong.";
}

// ============================================================
// LOGIN
// ============================================================

export async function loginRequest(email, password) {
  try {
    const { data } = await authApi.post("/auth/login", {
      email,
      password,
    });

    return data;
  } catch (error) {
    throw new Error(getAuthError(error));
  }
}

// ============================================================
// REGISTER
// ============================================================

export async function registerRequest(name, email, password) {
  try {
    const { data } = await authApi.post("/auth/register", {
      name,
      email,
      password,
    });

    return data;
  } catch (error) {
    throw new Error(getAuthError(error));
  }
}

// ============================================================
// VALIDATE USER SESSION
// ============================================================

export async function validateSession(token) {
  try {
    const { data } = await authApi.get("/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return data;
  } catch (error) {
    throw new Error(getAuthError(error));
  }
}

export default authApi;
