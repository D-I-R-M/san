import React, { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, X, Send } from "lucide-react";

const ROUTES = [
  "/eligibility-checker",
  "/emergency-request",
  "/request-blood",
  "/register-donor",
  "/blood-groups",
  "/find-blood",
  "/find-donors",
  "/blood-banks",
  "/hospitals",
  "/process",
  "/register",
  "/contact",
  "/login",
  "/faq",
];
const ROUTE_RE = new RegExp(`(${ROUTES.join("|")})(?![\\w-])`, "g");

const SUGGESTIONS = [
  "Am I eligible to donate?",
  "Can O+ donate to A+?",
  "What happens during donation?",
];

// Turn known page paths in a reply into clickable in-app links
function renderWithLinks(text) {
  const parts = text.split(ROUTE_RE);
  return parts.map((part, i) =>
    ROUTES.includes(part) ? (
      <Link key={i} to={part} className="chat-link">
        {part}
      </Link>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm the BloodCare assistant. Ask me about donor eligibility, blood group compatibility or how to use this site.",
    },
  ]);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (open && bottomRef.current) bottomRef.current.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, loading]);

  const send = async (text) => {
    const content = text.trim();
    if (!content || loading) return;

    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Skip the local greeting; the API expects the chat to start with a user turn
        body: JSON.stringify({ messages: next.slice(1) }),
      });
      const data = await res.json().catch(() => ({}));
      const reply =
        data.reply ||
        data.message ||
        "Sorry, I couldn't answer that right now. Please try again in a moment.";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "assistant", content: "I can't reach the server right now. Please check your connection and try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  return (
    <>
      {open && (
        <div className="chat-panel" role="dialog" aria-label="BloodCare assistant">
          <div className="chat-header">
            <div>
              <strong>BloodCare Assistant</strong>
              <div className="chat-sub">Not medical advice</div>
            </div>
            <button type="button" className="chat-icon-btn" onClick={() => setOpen(false)} aria-label="Close chat">
              <X size={18} />
            </button>
          </div>

          <div className="chat-body">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role}`}>
                {m.role === "assistant" ? renderWithLinks(m.content) : m.content}
              </div>
            ))}
            {loading && <div className="chat-msg assistant chat-typing">Typing…</div>}
            {messages.length === 1 && !loading && (
              <div className="chat-suggestions">
                {SUGGESTIONS.map((s) => (
                  <button key={s} type="button" className="chat-chip" onClick={() => send(s)}>
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form className="chat-input-row" onSubmit={onSubmit}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              maxLength={500}
              aria-label="Your message"
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send message">
              <Send size={18} />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="chat-fab"
        onClick={() => setOpen((o) => !o)}
        aria-label={open ? "Close chat" : "Open chat assistant"}
      >
        {open ? <X size={26} /> : <MessageCircle size={26} />}
      </button>
    </>
  );
}
