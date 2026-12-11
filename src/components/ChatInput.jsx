import { ImagePlus, Mic, Send, Paperclip } from "lucide-react";
import { useRef, useState } from "react";

export default function ChatInput({ onSend, onVoice, disabled }) {
  const [text, setText] = useState("");
  const fileRef = useRef(null);

  const submit = e => {
    e.preventDefault();
    if (!text.trim() || disabled) return;
    onSend(text.trim());
    setText("");
  };

  return <form className="chat-input" onSubmit={submit}>
    <input ref={fileRef} type="file" accept="image/*" hidden />
    <button type="button" className="input-icon" onClick={() => fileRef.current?.click()} title="Attach image"><Paperclip size={19}/></button>
    <input value={text} onChange={e => setText(e.target.value)} placeholder="Describe your symptoms or ask a health question..." disabled={disabled}/>
    <button type="button" className="input-icon" onClick={onVoice} title="Voice input"><Mic size={19}/></button>
    <button className="send-btn" disabled={!text.trim() || disabled}><Send size={18}/></button>
  </form>;
}