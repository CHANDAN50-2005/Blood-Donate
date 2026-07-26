import React, { useState, useEffect, useRef } from "react";

const QUICK_REPLIES = ["I'm on my way!", "I've arrived at reception", "Running 5 min late", "Need directions"];

/** Floating chat widget for donor-hospital coordination */
export default function ChatWidget({ messages, onSend, onClose, requestInfo }) {
  const [input, setInput]       = useState("");
  const [isMinimized, setIsMinimized] = useState(false);
  const bottomRef               = useRef(null);

  useEffect(() => {
    if (!isMinimized) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isMinimized]);

  const handleSend = (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    onSend(msg);
    setInput("");
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-24 md:bottom-6 right-4 z-50">
        <button
          onClick={() => setIsMinimized(false)}
          className="relative flex items-center gap-2 bg-primary text-white px-4 py-3 rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all animate-heartbeat"
        >
          <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>chat</span>
          <span className="text-sm font-bold">Live Chat</span>
          <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-error text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            {messages.filter(m => m.isBot).length}
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-24 md:bottom-6 right-4 z-50 w-80 flex flex-col rounded-2xl overflow-hidden chat-panel bg-white animate-scaleUp">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-primary-container text-white px-4 py-3 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
          <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm leading-tight truncate">
            {requestInfo?.hospital || "Hospital Coordination"}
          </p>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse" />
            <p className="text-[10px] text-white/80">Live</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setIsMinimized(true)} className="text-white/80 hover:text-white">
            <span className="material-symbols-outlined text-sm">remove</span>
          </button>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface-container-lowest max-h-64">
        {messages.map((msg, idx) => (
          <div
            key={msg.id || idx}
            className={`flex animate-chatBubbleIn ${msg.isBot ? "justify-start" : "justify-end"}`}
            style={{ animationDelay: `${idx * 60}ms` }}
          >
            {msg.isBot && (
              <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold mr-2 flex-shrink-0 mt-1">
                VP
              </div>
            )}
            <div
              className={`max-w-[80%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                msg.isBot
                  ? "bg-white border border-outline-variant/20 text-on-surface rounded-tl-sm shadow-sm"
                  : "bg-primary text-white rounded-tr-sm"
              }`}
            >
              {msg.text}
              <p className={`text-[9px] mt-1 ${msg.isBot ? "text-on-surface-variant/60" : "text-white/60"}`}>
                {msg.time}
              </p>
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Quick replies */}
      <div className="px-3 py-2 border-t border-outline-variant/10 flex gap-2 overflow-x-auto">
        {QUICK_REPLIES.map(r => (
          <button
            key={r}
            onClick={() => handleSend(r)}
            className="flex-shrink-0 text-[10px] bg-primary/5 text-primary border border-primary/20 px-2 py-1 rounded-full font-bold hover:bg-primary/10 transition-colors"
          >
            {r}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 p-3 border-t border-outline-variant/10">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && handleSend()}
          placeholder="Type a message..."
          className="flex-1 text-sm bg-surface-container-low rounded-full px-4 py-2 border border-outline-variant/30 outline-none focus:border-primary transition-colors"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim()}
          className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-sm">send</span>
        </button>
      </div>
    </div>
  );
}
