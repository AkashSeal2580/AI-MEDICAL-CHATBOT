import { Bell, Search, Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Topbar() {
  const { user } = useAuth();
  return (
    <header className="topbar">
      <button className="mobile-menu"><Menu size={20}/></button>
      <div className="search"><Search size={18}/><input placeholder="Search consultations..." /></div>
      <div className="top-actions">
        <button className="icon-btn"><Bell size={19}/><i/></button>
        <div className="top-user">
          <div className="avatar">{user?.name?.[0]?.toUpperCase() || "U"}</div>
          <div><b>{user?.name || "User"}</b><span>{user?.role === "ADMIN" ? "Administrator" : "Patient"}</span></div>
        </div>
      </div>
    </header>
  );
}