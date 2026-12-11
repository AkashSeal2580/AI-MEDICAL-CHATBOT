import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loginRequest, registerRequest, validateSession } from "../services/authApi";

const AuthContext = createContext(null);
const TOKEN_KEY = "medai_access_token";

function readToken() {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readToken);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const profile = await validateSession(token);
        if (active) {
          setUser(profile);
          localStorage.setItem("medai_user", JSON.stringify(profile));
        }
      } catch {
        try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem("medai_user"); } catch { /* storage may be unavailable */ }
        if (active) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    restoreSession();
    return () => { active = false; };
  }, [token]);

  async function login(email, password) {
    const session = await loginRequest(email.trim(), password);
    localStorage.setItem(TOKEN_KEY, session.token);
    setToken(session.token);
    const profile = {
      id: session.id,
      name: session.name,
      email: session.email,
      role: session.role,
    };
    localStorage.setItem("medai_user", JSON.stringify(profile));
    setUser(profile);
    return session;
  }

  async function register(name, email, password) {
    const session = await registerRequest(name.trim(), email.trim(), password);
    localStorage.setItem(TOKEN_KEY, session.token);
    setToken(session.token);
    const profile = {
      id: session.id,
      name: session.name,
      email: session.email,
      role: session.role,
    };
    localStorage.setItem("medai_user", JSON.stringify(profile));
    setUser(profile);
    return session;
  }

  function logout() {
    try { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem("medai_user"); } catch { /* storage may be unavailable */ }
    setToken(null);
    setUser(null);
  }

  const value = useMemo(() => ({ user, token, loading, login, register, logout }), [user, token, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
