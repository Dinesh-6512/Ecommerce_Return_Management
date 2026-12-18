import { useState } from "react";
import { useLocation } from "react-router-dom";
import { apiRequest } from "../api.js";

const SAMPLE_MANUALS = [
  { label: "Wireless Headphones", file: "wireless-headphones.pdf" },
  { label: "Smart Watch", file: "smart-watch.pdf" },
  { label: "Ceramic Coffee Mug", file: "ceramic-coffee-mug.pdf" },
  { label: "Bluetooth Speaker", file: "bluetooth-speaker.pdf" },
];

export default function ShopAssistant({ user }) {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [showManuals, setShowManuals] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Ask me about products, your cart, orders, returns, or product manuals.",
      sources: [],
    },
  ]);

  if (!user || location.pathname === "/login" || location.pathname === "/register") {
    return null;
  }

  async function handleSend(e) {
    e.preventDefault();
    const question = input.trim();
    if (!question || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: question, sources: [] }]);
    setInput("");
    setLoading(true);

    try {
      const data = await apiRequest("/chat", {
        method: "POST",
        body: JSON.stringify({ question }),
      });
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer || "I could not find an answer.",
          sources: data.sources || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err.message || "Sorry, something went wrong. Please try again.",
          sources: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="chat-widget">
      {open && (
        <div className="chat-window" role="dialog" aria-label="ShopEasy Assistant">
          <div className="chat-header">
            <span className="chat-title">ShopEasy Assistant</span>
            <div className="chat-header-actions">
              <button
                type="button"
                className="chat-manuals-toggle"
                onClick={() => setShowManuals((s) => !s)}
              >
                Download manuals
              </button>
              <button
                type="button"
                className="chat-close-btn"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
              >
                ×
              </button>
            </div>
          </div>

          {showManuals && (
            <div className="chat-manuals-bar">
              {SAMPLE_MANUALS.map((m) => (
                <a
                  key={m.file}
                  href={`/manuals/${m.file}`}
                  target="_blank"
                  rel="noreferrer"
                  download
                  className="chat-manual-link"
                >
                  {m.label} (PDF)
                </a>
              ))}
            </div>
          )}

          <div className="chat-messages">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble-row ${msg.role}`}>
                <div className={`chat-bubble ${msg.role}`}>
                  <div className="chat-bubble-text">{msg.text}</div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="chat-sources">
                      {msg.sources.map((src, sIdx) => (
                        <div key={sIdx} className="source-chip">
                          <span>
                            {src.product} — {src.section}
                          </span>
                          {src.file_name && (
                            <a
                              href={src.download_url || `/manuals/${src.file_name}`}
                              target="_blank"
                              rel="noreferrer"
                              download
                              className="source-download"
                            >
                              Download manual
                            </a>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="chat-bubble-row assistant">
                <div className="chat-bubble assistant chat-typing">Thinking...</div>
              </div>
            )}
          </div>

          <form className="chat-input-bar" onSubmit={handleSend}>
            <input
              type="text"
              className="chat-input"
              placeholder="Ask about products, orders, or manuals..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !input.trim()}>
              Send
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="chat-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Open ShopEasy Assistant"
      >
        💬
      </button>
    </div>
  );
}
