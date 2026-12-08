import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MessageCircle, X, Send } from "lucide-react";
import { helperReply } from "../lib/workspaceTools";

export default function CareerHelper() {
  const [open, setOpen] = useState(false),
    [text, setText] = useState("");
  const [messages, setMessages] = useState([]);
  function send(event) {
    event.preventDefault();
    if (!text.trim()) return;
    const [reply, to] = helperReply(text);
    setMessages((previous) => [
      ...previous.slice(-8),
      { question: text.trim(), reply, to },
    ]);
    setText("");
  }
  return (
    <div className="career-helper">
      {open && (
        <section className="helper-window" aria-label="Career helper">
          <header>
            <div>
              <strong>Career helper</strong>
              <small>Built-in guidance · no AI service</small>
            </div>
            <button
              aria-label="Close career helper"
              onClick={() => setOpen(false)}
            >
              <X size={18} />
            </button>
          </header>
          <div className="helper-messages" role="log" aria-live="polite">
            <p>What would you like to work on today?</p>
            {!messages.length && (
              <div className="helper-suggestions">
                {[
                  "Find courses",
                  "Prepare for interviews",
                  "Explain my scores",
                ].map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      const [reply, to] = helperReply(t);
                      setMessages([{ question: t, reply, to }]);
                    }}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) => (
              <div key={i}>
                <p className="helper-question">{m.question}</p>
                <p>{m.reply}</p>
                <Link to={m.to} onClick={() => setOpen(false)}>
                  Open page →
                </Link>
              </div>
            ))}
          </div>
          <form onSubmit={send}>
            <label className="sr-only" htmlFor="helper-input">
              Ask the career helper
            </label>
            <input
              id="helper-input"
              value={text}
              maxLength={300}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ask about your workspace…"
            />
            <button aria-label="Send question" disabled={!text.trim()}>
              <Send size={17} />
            </button>
          </form>
        </section>
      )}
      <button
        className="helper-toggle"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <MessageCircle size={19} /> Career helper
      </button>
    </div>
  );
}
