import { Bot } from "lucide-react";
export default function LoadingMessage() {
  return <div className="message-row">
    <div className="message-avatar"><Bot size={18}/></div>
    <div className="message-wrap"><div className="message-author">MedAI</div>
      <div className="message-bubble typing"><i/><i/><i/></div>
    </div>
  </div>;
}