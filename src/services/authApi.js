import axios from "axios";

const AUTH_BASE =
  import.meta.env.VITE_AUTH_API_BASE_URL || "http://localhost:8081/api";

const authApi = axios.create({
  baseURL: AUTH_BASE,
  timeout: 15000,
  headers: { Accept: "application/json" },
});

export function getAuthError(error) {
  if (error.response) {
    const data = error.response.data;
    if (typeof data === "string") return data;
    return data?.detail || data?.message || data?.error || "Authentication failed.";
  }
  if (error.request) {
    return "Cannot connect to the authentication server. Make sure Spring Boot is running on port 8081.";
  }
  return error.message || "Something went wrong.";
}

export async function loginRequest(email, password) {
  try {
    const { data } = await authApi.post("/auth/login", { email, password });
    return data;
  } catch (error) {
    throw new Error(getAuthError(error));
  }
}

export async function registerRequest(name, email, password) {
  try {
    const { data } = await authApi.post("/auth/register", { name, email, password });
    return data;
  } catch (error) {
    throw new Error(getAuthError(error));
  }
}

export async function validateSession(token) {
  const { data } = await authApi.get("/auth/me", {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data;
}

export default authApi;
