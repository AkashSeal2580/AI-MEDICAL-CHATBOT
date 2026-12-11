
import { addHistory } from "../services/history";
import { Headphones, ShieldAlert, Volume2 } from "lucide-react";
import { useState } from "react";
import { sendVoice, BASE } from "../services/api";
import VoiceRecorder from "../components/VoiceRecorder";

export default function VoiceAssistant() {
  const [turns, setTurns] = useState([]);
  const [audio, setAudio] = useState(null);
  const [status, setStatus] = useState("");

  async function complete(blob) {
    if (!blob || blob.size === 0) {
      setStatus("No audio recorded. Please try again.");
      return;
    }

    setStatus("Thinking...");

    try {
      const formData = new FormData();

      // Backend requires this exact field name: audio
      formData.append("audio", blob, "recording.webm");

      // Send conversation history
      formData.append("history", JSON.stringify(turns));

      const d = await sendVoice(formData);

      if (!d.success && d.error) {
        throw new Error(d.error);
      }

      addHistory("Voice", d.transcript);

      setTurns((previous) => [
        ...previous,
        { role: "user", content: d.transcript },
        { role: "assistant", content: d.response },
      ]);

      setAudio(
        d.audio_url
          ? new URL(d.audio_url, new URL(BASE, window.location.href)).href
          : null
      );

      setStatus("");
    } catch (error) {
      console.error("Voice assistant error:", error);
      addHistory("Voice", "Voice consultation", "Failed");
      setStatus(error.message || "Could not process audio. Check the backend.");
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <span className="eyebrow">VOICE CONSULTATION</span>
          <h1>Talk to MedAI</h1>
          <p>
            Use your voice for a more natural medical information conversation.
          </p>
        </div>
      </div>

      <div className="voice-layout">
        <section className="panel voice-panel">
          <VoiceRecorder onComplete={complete} />

          {audio && localStorage.getItem("medai-voice") !== "false" && (
            <div className="audio-result">
              <Volume2 size={18} />
              <audio key={audio} controls autoPlay src={audio} />
            </div>
          )}
        </section>

        <section className="panel transcript-panel">
          <div className="panel-head">
            <div>
              <h2>Conversation</h2>
              <p>Speech transcription and AI response</p>
            </div>
            <Headphones size={20} />
          </div>

          {!turns.length && (
            <div className="transcript-box">
              <p>Your conversation will appear here.</p>
            </div>
          )}

          {turns.map((message, index) => (
            <div
              key={index}
              className={
                message.role === "user"
                  ? "transcript-box"
                  : "doctor-response"
              }
            >
              <span>{message.role === "user" ? "YOU" : "MEDAI"}</span>
              <p>{message.content}</p>
            </div>
          ))}

          {status && <p>{status}</p>}
        </section>
      </div>

      <div className="medical-notice">
        <ShieldAlert size={20} />
        <div>
          <b>Voice privacy</b>
          <p>
            Only record information you are comfortable sharing. Recordings
            are sent to your backend and AI providers.
          </p>
        </div>
      </div>
    </div>
  );
}
