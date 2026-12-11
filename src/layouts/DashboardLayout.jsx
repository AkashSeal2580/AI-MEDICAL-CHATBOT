import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import NotificationBar from "../components/NotificationBar";
import Topbar from "../components/Topbar";

export default function DashboardLayout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-area">
        <Topbar />
        <NotificationBar />
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}