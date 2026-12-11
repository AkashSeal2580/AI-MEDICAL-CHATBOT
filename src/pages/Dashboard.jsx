import { Activity, ArrowUpRight, Bot, FileImage, Mic2, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import StatCard from "../components/StatCard";
import { getHistory } from "../services/history";

export default function Dashboard() {
  const {user}=useAuth();
  const consultations=getHistory();
  const count=type=>String(consultations.filter(c=>c.type===type&&c.status==="Completed").length);
  return <div>
    <div className="page-head">
      <div><span className="eyebrow">PERSONAL DASHBOARD</span><h1>Hello, {user?.name?.split(" ")[0] || "there"} <span className="wave">👋</span></h1><p>How can MedAI assist you today?</p></div>
      <Link className="primary-btn" to="/chat"><Bot size={18}/> Start consultation</Link>
    </div>

    <div className="hero-card">
      <div className="hero-copy"><span className="pill"><Sparkles size={14}/> AI MEDICAL ASSISTANT</span><h2>Ask questions. Understand your health.</h2><p>Have a conversation, use your voice, or share an image for educational medical information.</p><Link to="/chat" className="hero-link">Open AI consultation <ArrowUpRight size={16}/></Link></div>
      <div className="hero-orb"><Activity size={74}/></div>
    </div>

    <div className="stats-grid">
      <StatCard icon={Bot} label="Consultations" value={count("Chat")} note="Total"/>
      <StatCard icon={Mic2} label="Voice sessions" value={count("Voice")} note="Total"/>
      <StatCard icon={FileImage} label="Images analyzed" value={count("Image")} note="Total"/>
      <StatCard icon={ShieldCheck} label="Privacy status" value="Protected" note="Local session"/>
    </div>

    <div className="section-grid">
      <section className="panel"><div className="panel-head"><div><h2>Quick actions</h2><p>Choose how you'd like to interact</p></div></div>
        <div className="quick-grid">
          <Link to="/chat" className="quick-card"><span><Bot/></span><b>AI Consultation</b><small>Chat with your medical assistant</small></Link>
          <Link to="/voice" className="quick-card"><span><Mic2/></span><b>Voice Assistant</b><small>Speak naturally with AI</small></Link>
          <Link to="/image-analysis" className="quick-card"><span><FileImage/></span><b>Image Analysis</b><small>Upload an image for analysis</small></Link>
        </div>
      </section>
      <section className="panel"><div className="panel-head"><div><h2>Recent consultations</h2><p>Your latest activity</p></div><Link to="/history">View all</Link></div>
        <div className="activity-list">{consultations.slice(0,4).map(c=><div className="activity-row" key={c.id}><div className="activity-icon"><Activity size={17}/></div><div><b>{c.title}</b><small>{c.type} • {c.date}</small></div><span className="status">{c.status}</span></div>)}</div>
      </section>
    </div>
    <div className="medical-notice"><ShieldCheck size={20}/><div><b>Medical information notice</b><p>MedAI is designed for educational support. It cannot provide a definitive diagnosis or replace an in-person healthcare professional.</p></div></div>
  </div>;
}