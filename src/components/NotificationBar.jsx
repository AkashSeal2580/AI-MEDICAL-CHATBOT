import { Bell } from "lucide-react";
import { useEffect, useState } from "react";

export default function NotificationBar() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    let timer;
    const show = e => {
      if (localStorage.getItem("medai-notifications") === "false") return;
      setMessage(e.detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(""), 4000);
    };
    window.addEventListener("medai-notify", show);
    return () => { window.removeEventListener("medai-notify", show); clearTimeout(timer); };
  }, []);

  if (!message) return null;
  return (
    <div className="notification-bar" role="status" style={{ position: "fixed", right: 20, bottom: 20, zIndex: 1000 }}>
      <Bell size={18} />
      <div><strong>MedAI</strong><span>{message}</span></div>
    </div>
  );
}
