import { Camera, Mail, ShieldCheck, UserRound } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Profile(){
 const {user}=useAuth();
 return <div><div className="page-head"><div><span className="eyebrow">ACCOUNT</span><h1>Your profile</h1><p>Manage your basic account information.</p></div></div>
 <section className="panel profile-panel"><div className="profile-cover"></div><div className="profile-main"><div className="large-avatar">{user?.name?.[0]?.toUpperCase()||"U"}<button><Camera size={15}/></button></div><h2>{user?.name}</h2><p>{user?.email}</p><span className="user-id">{user?.id}</span></div>
 <div className="profile-fields"><div><label>Full name</label><div className="readonly"><UserRound size={17}/>{user?.name}</div></div><div><label>Email</label><div className="readonly"><Mail size={17}/>{user?.email}</div></div><div><label>Account ID</label><div className="readonly"><ShieldCheck size={17}/>{user?.id}</div></div></div></section></div>;
}