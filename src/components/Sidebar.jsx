import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Activity, Bot, ChevronLeft, ChevronRight, FileImage, History,
  LayoutDashboard, Mic2, Settings, UserRound, LogOut, ShieldCheck,
  BrainCircuit
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const items = [
  ["/", "Dashboard", LayoutDashboard],
  ["/chat", "AI Consultation", Bot],
  ["/voice", "Voice Assistant", Mic2],
  ["/image-analysis", "Image Analysis", FileImage],
  ["/ml-prediction", "ML Prediction", BrainCircuit],
  ["/history", "Consultation History", History]
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><Activity size={22} /></div>
        {!collapsed && <div><strong>MedAI</strong><span>Medical Assistant</span></div>}
      </div>

      <button className="collapse-btn" onClick={() => setCollapsed(v => !v)}>
        {collapsed ? <ChevronRight size={17}/> : <ChevronLeft size={17}/>}
      </button>

      <nav className="nav-list">
        <div className="nav-label">{!collapsed && "MAIN"}</div>
        {items.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} end={to === "/"} className="nav-item" title={label}>
            <Icon size={19}/><span>{!collapsed && label}</span>
          </NavLink>
        ))}
        <div className="nav-label">{!collapsed && "ACCOUNT"}</div>
        <NavLink to="/profile" className="nav-item" title="Profile">
          <UserRound size={19}/><span>{!collapsed && "Profile"}</span>
        </NavLink>
        <NavLink to="/settings" className="nav-item" title="Settings">
          <Settings size={19}/><span>{!collapsed && "Settings"}</span>
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        {!collapsed && (
          <div className="privacy-box">
            <ShieldCheck size={18}/>
            <div><b>Privacy first</b><small>Your conversations stay private.</small></div>
          </div>
        )}
        <button className="nav-item logout" onClick={logout} title="Logout">
          <LogOut size={19}/><span>{!collapsed && "Sign out"}</span>
        </button>
        {!collapsed && user && <div className="mini-user"><div className="avatar">{user.name[0]?.toUpperCase()}</div><div><b>{user.name}</b><small>{user.role === "ADMIN" ? "Administrator" : user.id}</small></div></div>}
      </div>
    </aside>
  );
}