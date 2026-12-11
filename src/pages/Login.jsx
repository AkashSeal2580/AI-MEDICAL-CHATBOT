import { Activity, ArrowRight, LockKeyhole, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setSubmitting(false);
    }
  }

  return <div className="auth-page">
    <div className="auth-brand"><div className="brand-mark"><Activity size={24} /></div><b>MedAI</b></div>
    <div className="auth-card">
      <div className="auth-heading"><span className="eyebrow">WELCOME BACK</span><h1>Your health, supported by AI.</h1><p>Sign in to continue your private medical assistant experience.</p></div>
      <form onSubmit={submit} className="form">
        <label>Email<div className="field"><Mail size={18} /><input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></div></label>
        <label>Password<div className="field"><LockKeyhole size={18} /><input type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" /></div></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="primary-btn full" type="submit" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">Don't have an account? <Link to="/register">Create one</Link></p>
      <div className="disclaimer">MedAI provides educational information and does not replace a qualified healthcare professional.</div>
    </div>
  </div>;
}
