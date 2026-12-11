import { Bot, Copy, UserRound, Volume2 } from "lucide-react";

export default function ChatMessage({ message }) {
  const isUser = message.role === "user";
  const copy = () => navigator.clipboard?.writeText(message.content);
  return (
    <div className={`message-row ${isUser ? "user-row" : ""}`}>
      <div className={`message-avatar ${isUser ? "user-avatar" : ""}`}>
        {isUser ? <UserRound size={17}/> : <Bot size={18}/>}
      </div>
      <div className="message-wrap">
        <div className="message-author">{isUser ? "You" : "MedAI"} <span>{message.time}</span></div>
        <div className="message-bubble">{message.content}</div>
        {!isUser && <div className="message-tools">
          <button onClick={copy}><Copy size={14}/> Copy</button>
          <button onClick={() => { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(message.content)); }}><Volume2 size={14}/> Listen</button>
        </div>}
      </div>
    </div>
  );
}