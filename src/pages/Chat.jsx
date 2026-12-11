
import { addHistory } from "../services/history";
import { useEffect, useRef, useState } from "react";
import { Bot, RotateCcw, ShieldAlert } from "lucide-react";
import { useNavigate } from "react-router-dom";

import ChatMessage from "../components/ChatMessage";
import ChatInput from "../components/ChatInput";
import LoadingMessage from "../components/LoadingMessage";

import { sendChatMessage } from "../services/api";

const initial = [
  {
    role: "assistant",
    content:
      "Hello! I'm MedAI, your medical information assistant. Tell me what you're experiencing or ask a health-related question. I'll provide educational information and help you understand what may be worth discussing with a healthcare professional.",
    time: "Now",
  },
];

export default function Chat() {
  const [messages, setMessages] = useState(initial);
  const [loading, setLoading] = useState(false);

  const end = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function send(text) {
    if (loading || !text?.trim()) return;

    const userMessage = text.trim();

    // Keep previous conversation history
    const history = messages.slice(1).map(({ role, content }) => ({
      role,
      content,
    }));

    // Display user message
    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: userMessage,
        time: "Now",
      },
    ]);

    setLoading(true);

    try {
      // Send the correct request structure to FastAPI
      const data = await sendChatMessage({
        message: userMessage,
        history: history,
      });

      if (!data?.reply) {
        throw new Error("AI service returned an empty response.");
      }

      // Display AI response
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
          time: "Now",
        },
      ]);

      addHistory("Chat", userMessage);
    } catch (error) {
      console.error("MedAI Chat Error:", error);

      addHistory("Chat", userMessage, "Failed");

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content:
            error?.message ||
            "I couldn't connect to the AI service. Please check your backend connection.",
          time: "Now",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleNewChat() {
    setMessages(initial);
  }

  return (
    <div className="chat-page">

      {/* Header */}
      <div className="chat-head">
        <div>
          <span className="eyebrow">AI CONSULTATION</span>
          <h1>Medical Assistant</h1>
          <p>
            <span className="online-dot" />
            AI assistant is ready
          </p>
        </div>

        <button
          className="secondary-btn"
          onClick={handleNewChat}
          disabled={loading}
        >
          <RotateCcw size={16} />
          New chat
        </button>
      </div>

      {/* Chat Layout */}
      <div className="chat-layout">

        {/* Main Chat */}
        <section className="chat-panel">

          <div className="messages">
            {messages.map((message, index) => (
              <ChatMessage
                key={index}
                message={message}
              />
            ))}

            {loading && <LoadingMessage />}

            <div ref={end} />
          </div>

          <ChatInput
            onSend={send}
            onVoice={() => navigate("/voice")}
            disabled={loading}
          />

          <div className="chat-foot">
            <ShieldAlert size={14} />
            Educational information only — seek professional care for
            diagnosis or urgent symptoms.
          </div>

        </section>

        {/* Suggested Questions */}
        <aside className="chat-side">

          <h3>Suggested questions</h3>

          {[
            "What can cause a headache?",
            "How can I improve my sleep?",
            "What should I discuss with my doctor?",
            "How do I understand my symptoms?",
          ].map((question) => (
            <button
              key={question}
              onClick={() => send(question)}
              disabled={loading}
            >
              {question}
            </button>
          ))}

          <div className="side-note">
            <Bot size={20} />

            <b>How to use MedAI</b>

            <p>
              Describe symptoms clearly, mention duration and relevant
              context, and avoid sharing unnecessary personal information.
            </p>
          </div>

        </aside>

      </div>
    </div>
  );
}
