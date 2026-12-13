
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import "./index.css";

// ============================================================
// REMOVE CHATGPT REFERRAL PARAMETER FROM BROWSER URL
// ============================================================

const currentUrl = new URL(window.location.href);

if (currentUrl.searchParams.get("utm_source") === "chatgpt.com") {
  currentUrl.searchParams.delete("utm_source");

  window.history.replaceState(
    window.history.state,
    "",
    currentUrl.pathname + currentUrl.search + currentUrl.hash
  );
}

// ============================================================
// DARK MODE CONFIGURATION
// ============================================================

document.body.classList.toggle(
  "dark-mode",
  localStorage.getItem("medai-dark-mode") === "true"
);

// ============================================================
// REACT APPLICATION
// ============================================================

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>
);
