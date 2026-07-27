import React, { useState, useEffect, useRef } from "react";
import { api } from "../api";
import { socketService } from "../services/socket";

export default function ChatWidget({ activeRequest, currentUser, onClose }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef(null);

  const reqId = activeRequest?._id || activeRequest?.id || "default";

  useEffect(() => {
    fetchMessages();
    socketService.joinRequestRoom(reqId);

    const handleNewMsg = ({ requestId, message }) => {
      if (requestId === reqId || !activeRequest) {
        setMessages((prev) => [...prev, message]);
      }
    };

    socketService.on("new_chat_message", handleNewMsg);
    return () => {
      socketService.off("new_chat_message", handleNewMsg);
    };
  }, [reqId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await api.getChat(reqId);
      setMessages(res.messages || []);
    } catch (err) {
      console.error("Failed to fetch chat messages:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const msgData = {
      activeRequestId: reqId,
      message: {
        sender: currentUser?.name || "Anonymous User",
        senderRole: currentUser?.role?.toUpperCase() || "RESPONDER",
        text: inputText.trim(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isBot: false
      }
    };

    const sentText = inputText.trim();
    setInputText("");

    try {
      // Emit via socket for instant live reflection across all connected users
      socketService.sendChat({
        requestId: reqId,
        sender: currentUser?.name || "Anonymous User",
        senderRole: currentUser?.role?.toUpperCase() || "RESPONDER",
        text: sentText
      });
      // Save to database
      await api.sendChatMessage(msgData);
    } catch (err) {
      console.error("Chat send error:", err);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 sm:w-96 bg-white dark:bg-surface-dim rounded-3xl shadow-2xl border border-outline-variant/40 flex flex-col overflow-hidden max-h-[500px] animate-scaleUp">
      
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-secondary p-4 text-white flex items-center justify-between shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-black text-xs border border-white/30">
            {activeRequest?.bloodType || "O+"}
          </div>
          <div>
            <h4 className="font-extrabold text-sm leading-tight flex items-center gap-1.5">
              <span>Emergency Dispatch Chat</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </h4>
            <p className="text-[10px] text-white/80 truncate max-w-[180px]">
              {activeRequest?.patientName ? `Patient: ${activeRequest.patientName}` : "General Emergency Response"}
            </p>
          </div>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/10 transition-colors">
          <span className="material-symbols-outlined text-sm">close</span>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-surface-container-lowest min-h-[250px] max-h-[340px]">
        {loading ? (
          <div className="text-center py-10 text-on-surface-variant text-xs font-bold">
            <span className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto block mb-2" />
            <span>Connecting to live emergency dispatch channel...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-10 text-on-surface-variant text-xs space-y-1">
            <span className="material-symbols-outlined text-3xl text-primary/40">forum</span>
            <p className="font-bold text-on-surface">No messages yet in this dispatch</p>
            <p className="text-[11px]">Coordinate arrival, parking, or ER bed details with responding nurses and donors here.</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.sender === (currentUser?.name || "Anonymous User");
            return (
              <div key={idx} className={`flex flex-col ${isMe ? "items-end" : "items-start"} animate-fadeIn`}>
                <div className="flex items-baseline gap-1.5 mb-1 px-1">
                  <span className="text-[10px] font-extrabold text-on-surface">{msg.sender}</span>
                  <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-primary/10 text-primary border border-primary/20">
                    {msg.senderRole}
                  </span>
                  <span className="text-[9px] text-on-surface-variant">{msg.time}</span>
                </div>
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                    isMe
                      ? "bg-primary text-white rounded-br-none shadow-sm"
                      : "bg-surface-container-low border border-outline-variant/30 text-on-surface rounded-bl-none shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 bg-surface-container-low border-t border-outline-variant/30 flex items-center gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type live update for ER staff..."
          className="flex-1 px-3.5 py-2.5 bg-white dark:bg-surface border border-outline-variant rounded-xl text-xs sm:text-sm text-on-surface outline-none focus:border-primary transition-all"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2.5 bg-primary text-white rounded-xl shadow-md hover:scale-105 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-sm">send</span>
        </button>
      </form>

    </div>
  );
}
