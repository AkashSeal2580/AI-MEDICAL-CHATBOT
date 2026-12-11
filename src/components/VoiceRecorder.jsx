import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function VoiceRecorder({ onComplete }) {
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const mediaRef = useRef(null);
  const chunks = useRef([]);
  const timer = useRef(null);

  useEffect(() => () => clearInterval(timer.current), []);

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunks.current = [];
      recorder.ondataavailable = e => chunks.current.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        const blob = new Blob(chunks.current, { type: "audio/webm" });
        onComplete?.(blob);
      };
      recorder.start();
      mediaRef.current = recorder;
      setRecording(true); setSeconds(0);
      timer.current = setInterval(() => setSeconds(s => s + 1), 1000);
    } catch {
      alert("Microphone permission is required for voice consultation.");
    }
  }

  function stop() {
    mediaRef.current?.stop();
    clearInterval(timer.current);
    setRecording(false);
  }

  return <div className="voice-recorder">
    <div className={`mic-orb ${recording ? "recording" : ""}`}>
      <Mic size={42}/>
    </div>
    <div className="voice-time">{String(Math.floor(seconds/60)).padStart(2,"0")}:{String(seconds%60).padStart(2,"0")}</div>
    <p>{recording ? "Listening… speak clearly" : "Tap the microphone to start"}</p>
    <button className={recording ? "danger-btn" : "primary-btn"} onClick={recording ? stop : start}>
      {recording ? <><Square size={17}/> Stop recording</> : <><Mic size={17}/> Start recording</>}
    </button>
  </div>;
}