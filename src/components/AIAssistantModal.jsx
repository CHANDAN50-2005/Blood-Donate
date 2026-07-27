import React, { useState, useEffect } from "react";
import { api } from "../api";

const QUICK_PROMPTS = [
  "Who can receive O- universal blood?",
  "Can I donate after getting a tattoo?",
  "Should I fast or eat before my appointment?",
  "How often can I donate Whole Blood?",
  "Can I drink alcohol or beer before donating?",
  "Can I donate if I have a mild cold or fever?"
];

export default function AIAssistantModal({ isOpen, onClose }) {
  const [tab, setTab] = useState("faq"); // 'faq' or 'shortage'
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    {
      sender: "bot",
      text: "Hello! I am the LifeLink AI Assistant. Ask me anything about blood donation eligibility, safety protocols, preparation tips, or check live hospital inventory predictions!",
      category: "Welcome",
      confidence: 1.0,
      actionTip: "Select a quick topic below or type your question in the chat box."
    }
  ]);

  const [shortages, setShortages] = useState([]);
  const [loadingShortages, setLoadingShortages] = useState(false);

  useEffect(() => {
    if (isOpen && tab === "shortage") {
      fetchShortages();
    }
  }, [isOpen, tab]);

  const fetchShortages = async () => {
    setLoadingShortages(true);
    try {
      const res = await api.predictShortages();
      setShortages(res.shortageAlerts || []);
    } catch (err) {
      console.error("Failed to load shortage predictions:", err);
    } finally {
      setLoadingShortages(false);
    }
  };

  const handleSendQuery = async (textToSend) => {
    const q = textToSend || query;
    if (!q.trim()) return;

    // Add user message
    const userMsg = { sender: "user", text: q };
    setChatHistory((prev) => [...prev, userMsg]);
    if (!textToSend) setQuery("");
    setLoading(true);

    try {
      const res = await api.answerFaq(q);
      setChatHistory((prev) => [
        ...prev,
        {
          sender: "bot",
          text: res.answer,
          category: res.category || "Medical Triage",
          confidence: res.confidence || 0.95,
          actionTip: res.actionTip
        }
      ]);
    } catch (err) {
      setChatHistory((prev) => [
        ...prev,
        {
          sender: "bot",
          text: "I apologize, but I encountered a temporary connection issue. Please consult our medical staff for urgent medical triage.",
          category: "System Error"
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-surface-dim rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-outline-variant/40 flex flex-col max-h-[85vh] animate-scaleUp">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-800 via-indigo-800 to-purple-900 p-6 text-white relative">
          <button onClick={onClose} className="absolute top-5 right-5 text-white/80 hover:text-white transition-colors">
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20">
              <span className="material-symbols-outlined text-2xl text-purple-300 animate-spin-slow" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
            </div>
            <div>
              <h2 className="font-extrabold text-xl tracking-tight flex items-center gap-2">
                <span>LifeLink AI Intelligence Engine</span>
                <span className="text-[10px] bg-purple-500/30 px-2 py-0.5 rounded-full border border-purple-400/30 uppercase font-mono tracking-widest">
                  Neural v2.4
                </span>
              </h2>
              <p className="text-xs text-purple-200">
                Instant medical triage, eligibility verification & automated shortage forecasting
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex gap-2 mt-5 border-t border-white/15 pt-4">
            <button
              onClick={() => setTab("faq")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                tab === "faq" ? "bg-white text-purple-950 shadow-md" : "text-white/80 hover:bg-white/10"
              }`}
            >
              <span className="material-symbols-outlined text-base">forum</span>
              <span>AI Medical FAQ & Triage</span>
            </button>
            <button
              onClick={() => setTab("shortage")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                tab === "shortage" ? "bg-white text-purple-950 shadow-md" : "text-white/80 hover:bg-white/10"
              }`}
            >
              <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>analytics</span>
              <span>AI Shortage Predictor</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        {tab === "faq" ? (
          <div className="flex-1 flex flex-col overflow-hidden bg-surface-container-lowest">
            {/* Quick Prompts */}
            <div className="p-3 bg-purple-50/50 dark:bg-purple-950/20 border-b border-outline-variant/20 overflow-x-auto">
              <p className="text-[10px] font-bold text-purple-800 dark:text-purple-300 uppercase tracking-wider mb-2 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">bolt</span>
                <span>Frequently Asked Medical Questions</span>
              </p>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => handleSendQuery(prompt)}
                    disabled={loading}
                    className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-surface border border-purple-200 dark:border-purple-800/40 text-[11px] font-semibold text-purple-900 dark:text-purple-200 hover:bg-purple-600 hover:text-white hover:border-purple-600 transition-all text-left shadow-2xs"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat History */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {chatHistory.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${msg.sender === "user" ? "items-end" : "items-start"} animate-fadeIn`}
                >
                  <div
                    className={`max-w-[85%] p-4 rounded-2xl ${
                      msg.sender === "user"
                        ? "bg-primary text-white rounded-br-none shadow-md"
                        : "bg-surface-container-low border border-outline-variant/40 text-on-surface rounded-bl-none shadow-sm"
                    }`}
                  >
                    {msg.sender === "bot" && (
                      <div className="flex items-center justify-between gap-4 mb-2 pb-1.5 border-b border-outline-variant/30 text-[11px]">
                        <span className="font-bold text-purple-700 dark:text-purple-300 flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                          <span>{msg.category}</span>
                        </span>
                        {msg.confidence && (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 font-mono font-bold text-[10px] border border-emerald-500/20">
                            Confidence: {Math.round(msg.confidence * 100)}%
                          </span>
                        )}
                      </div>
                    )}
                    <p className="text-xs sm:text-sm leading-relaxed">{msg.text}</p>

                    {msg.actionTip && (
                      <div className="mt-3 pt-2 border-t border-purple-200 dark:border-purple-800/30 flex items-start gap-2 text-[11px] text-purple-800 dark:text-purple-300 font-medium bg-purple-500/5 p-2 rounded-xl">
                        <span className="material-symbols-outlined text-sm text-purple-600 mt-0.5">tips_and_updates</span>
                        <span>{msg.actionTip}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-2 text-xs text-purple-600 font-bold p-3 bg-purple-50 rounded-2xl w-max animate-pulse">
                  <span className="w-2 h-2 bg-purple-600 rounded-full animate-ping" />
                  <span>AI Medical Assistant analyzing medical literature...</span>
                </div>
              )}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => { e.preventDefault(); handleSendQuery(); }}
              className="p-4 bg-surface-container-low border-t border-outline-variant/30 flex items-center gap-2"
            >
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask about medications, intervals, eligibility, or post-donation care..."
                className="flex-1 px-4 py-3 bg-white dark:bg-surface border border-outline-variant rounded-2xl text-xs sm:text-sm text-on-surface outline-none focus:border-purple-600 transition-all shadow-inner"
              />
              <button
                type="submit"
                disabled={loading || !query.trim()}
                className="p-3 bg-gradient-to-r from-purple-700 to-indigo-700 text-white rounded-2xl shadow-lg shadow-purple-500/20 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all flex items-center justify-center"
              >
                <span className="material-symbols-outlined">send</span>
              </button>
            </form>
          </div>
        ) : (
          /* Shortage Predictor Tab */
          <div className="flex-1 p-6 overflow-y-auto bg-surface-container-lowest">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-on-surface">AI Inventory Depletion Forecast</h3>
                <p className="text-xs text-on-surface-variant">
                  Real-time algorithmic consumption modeling across 8 blood groups at City Medical Center
                </p>
              </div>
              <button
                onClick={fetchShortages}
                disabled={loadingShortages}
                className="px-3 py-1.5 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold flex items-center gap-1 hover:bg-purple-100 transition-all"
              >
                <span className={`material-symbols-outlined text-sm ${loadingShortages ? "animate-spin" : ""}`}>refresh</span>
                <span>Recalculate</span>
              </button>
            </div>

            {loadingShortages ? (
              <div className="py-12 text-center text-on-surface-variant">
                <span className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto block mb-3" />
                <p className="text-sm font-bold">Simulating consumption vectors and ER burn rates...</p>
              </div>
            ) : shortages.length === 0 ? (
              <div className="p-8 text-center bg-emerald-50 dark:bg-emerald-950/20 rounded-2xl border border-emerald-200 text-emerald-800 dark:text-emerald-300">
                <span className="material-symbols-outlined text-4xl mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                <p className="font-bold text-sm">All Hospital Blood Banks Stable</p>
                <p className="text-xs mt-1">No critical inventory shortages projected over the next 7 days.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {shortages.map((alert, idx) => (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all hover:shadow-md ${
                      alert.severity === "CRITICAL_SHORTAGE"
                        ? "bg-red-50/70 dark:bg-red-950/30 border-red-300 text-red-900 dark:text-red-200"
                        : "bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 text-amber-900 dark:text-amber-200"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg border shadow-sm ${
                        alert.severity === "CRITICAL_SHORTAGE" ? "bg-red-600 text-white border-red-700 animate-pulse" : "bg-amber-500 text-white border-amber-600"
                      }`}>
                        {alert.bloodType}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-sm">
                            {alert.severity === "CRITICAL_SHORTAGE" ? "CRITICAL DEPLETION RISK" : "INVENTORY WARNING"}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-black/5 dark:bg-white/10">
                            {alert.currentUnits} / {alert.capacity} Units Left
                          </span>
                        </div>
                        <p className="text-xs mt-1 font-medium">{alert.recommendation}</p>
                      </div>
                    </div>

                    <div className="text-right flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-2 sm:pt-0">
                      <span className="text-[10px] font-bold text-on-surface-variant uppercase">Projected Stockout in</span>
                      <span className={`text-lg font-black font-mono ${alert.projectedDaysRemaining <= 2 ? "text-red-600 dark:text-red-400" : "text-amber-700"}`}>
                        ~{alert.projectedDaysRemaining} Days
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer info */}
        <div className="p-3 bg-surface-container-low border-t border-outline-variant/20 text-center text-[11px] text-on-surface-variant flex items-center justify-center gap-1.5">
          <span className="material-symbols-outlined text-xs text-purple-600">security</span>
          <span>HIPAA Compliant Medical AI Guidance · Consult physician before medical decisions</span>
        </div>

      </div>
    </div>
  );
}
