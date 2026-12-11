import {
  Bell,
  Moon,
  ShieldCheck,
  Volume2,
} from "lucide-react";

import { useEffect, useState } from "react";

// ============================================================
// SETTINGS PAGE
// ============================================================

export default function Settings() {

  // ==========================================================
  // LOAD SAVED SETTINGS
  // ==========================================================

  const [dark, setDark] = useState(() => {
    return localStorage.getItem("medai-dark-mode") === "true";
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("medai-notifications");

    // Default = ON
    return saved === null ? true : saved === "true";
  });

  const [voice, setVoice] = useState(() => {
    const saved = localStorage.getItem("medai-voice");

    // Default = ON
    return saved === null ? true : saved === "true";
  });


  // ==========================================================
  // APPLY DARK MODE
  // ==========================================================

  useEffect(() => {

    document.body.classList.toggle("dark-mode", dark);

    localStorage.setItem(
      "medai-dark-mode",
      String(dark)
    );

  }, [dark]);


  // ==========================================================
  // APPLY NOTIFICATION SETTING
  // ==========================================================

  useEffect(() => {

    document.body.classList.toggle(
      "notifications-enabled",
      notifications
    );

    document.body.classList.toggle(
      "notifications-disabled",
      !notifications
    );

    localStorage.setItem(
      "medai-notifications",
      String(notifications)
    );

  }, [notifications]);


  // ==========================================================
  // APPLY VOICE SETTING
  // ==========================================================

  useEffect(() => {

    document.body.classList.toggle(
      "voice-enabled",
      voice
    );

    document.body.classList.toggle(
      "voice-disabled",
      !voice
    );

    localStorage.setItem(
      "medai-voice",
      String(voice)
    );

  }, [voice]);


  // ==========================================================
  // TOGGLE FUNCTIONS
  // ==========================================================

  const handleDarkMode = () => {
    setDark((previous) => !previous);
  };

  const handleNotifications = () => {
    setNotifications((previous) => !previous);
  };

  const handleVoice = () => {
    setVoice((previous) => !previous);
  };


  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="settings-page">

      {/* ======================================================
          PAGE HEADER
      ====================================================== */}

      <div className="page-head">

        <div>

          <span className="eyebrow">
            PREFERENCES
          </span>

          <h1>
            Settings
          </h1>

          <p>
            Customize your MedAI experience.
          </p>

        </div>

      </div>


      {/* ======================================================
          SETTINGS PANEL
      ====================================================== */}

      <section className="panel settings-list">


        {/* ====================================================
            DARK APPEARANCE
        ==================================================== */}

        <Setting
          icon={Moon}
          title="Dark appearance"
          text="Use a darker interface for low-light environments."
          value={dark}
          set={handleDarkMode}
        />


        {/* ====================================================
            NOTIFICATIONS
        ==================================================== */}

        <Setting
          icon={Bell}
          title="Notifications"
          text={
            notifications
              ? "Receive updates about your consultations."
              : "Notifications are currently disabled."
          }
          value={notifications}
          set={handleNotifications}
        />


        {/* ====================================================
            AI VOICE
        ==================================================== */}

        <Setting
          icon={Volume2}
          title="AI voice responses"
          text={
            voice
              ? "Spoken AI responses are enabled."
              : "Spoken AI responses are disabled."
          }
          value={voice}
          set={handleVoice}
        />


        {/* ====================================================
            PRIVACY
        ==================================================== */}

        <div className="setting-row">

          <div className="setting-icon">
            <ShieldCheck size={19} />
          </div>

          <div className="setting-content">

            <b>
              Privacy & data
            </b>

            <p>
              Review how your data is handled by the
              backend you connect to this frontend.
            </p>

          </div>

          <button
            type="button"
            className="secondary-btn"
          >
            Review
          </button>

        </div>

      </section>

    </div>
  );
}


// ============================================================
// REUSABLE SETTING COMPONENT
// ============================================================

function Setting({
  icon: Icon,
  title,
  text,
  value,
  set,
}) {

  return (

    <div className="setting-row">

      {/* ICON */}

      <div className="setting-icon">
        <Icon size={19} />
      </div>


      {/* TEXT */}

      <div className="setting-content">

        <b>
          {title}
        </b>

        <p>
          {text}
        </p>

      </div>


      {/* TOGGLE */}

      <button
        type="button"
        className={`toggle ${value ? "on" : ""}`}
        onClick={set}
        aria-label={`Toggle ${title}`}
        aria-pressed={value}
      >

        <span />

      </button>

    </div>
  );
}