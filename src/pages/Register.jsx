import { Activity, ArrowRight, LockKeyhole, Mail, UserRound } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Unable to create your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return <div className="auth-page">
    <div className="auth-brand"><div className="brand-mark"><Activity size={24} /></div><b>MedAI</b></div>
    <div className="auth-card">
      <div className="auth-heading"><span className="eyebrow">GET STARTED</span><h1>Create your health space.</h1><p>Your personal dashboard for AI-assisted health conversations.</p></div>
      <form onSubmit={submit} className="form">
        <label>Full name<div className="field"><UserRound size={18} /><input autoComplete="name" required maxLength={100} value={name} onChange={e => setName(e.target.value)} placeholder="Your name" /></div></label>
        <label>Email<div className="field"><Mail size={18} /><input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></div></label>
        <label>Password<div className="field"><LockKeyhole size={18} /><input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" /></div></label>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button className="primary-btn full" type="submit" disabled={submitting}>{submitting ? "Creating account…" : "Create account"} <ArrowRight size={17} /></button>
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      <div className="disclaimer">New accounts are registered with the patient role.</div>
    </div>
  </div>;
}
