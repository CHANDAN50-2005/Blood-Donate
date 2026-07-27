import React, { useState, useEffect } from "react";

const NETWORK_EVENTS = [
  { id: 1, icon: "volunteer_activism", text: "Alex R. (O+) accepted emergency broadcast at St. Mary's Trauma Ward", time: "just now", color: "text-red-500", bg: "bg-red-500/10 border-red-500/20" },
  { id: 2, icon: "local_hospital", text: "City Medical Center requested 4 Units of O- for pediatric surgery", time: "1 min ago", color: "text-amber-500", bg: "bg-amber-500/10 border-amber-500/20" },
  { id: 3, icon: "verified", text: "Dr. Marcus Vance verified emergency clinical requisition Case #ER-9921", time: "2 mins ago", color: "text-emerald-500", bg: "bg-emerald-500/10 border-emerald-500/20" },
  { id: 4, icon: "bloodtype", text: "Sarah C. (A-) completed whole blood donation (+250 Hero Points awarded)", time: "4 mins ago", color: "text-purple-500", bg: "bg-purple-500/10 border-purple-500/20" },
  { id: 5, icon: "cell_tower", text: "Regional trauma radar scan completed: 14,205 donors active within 15 miles", time: "5 mins ago", color: "text-blue-500", bg: "bg-blue-500/10 border-blue-500/20" },
];

export default function LiveTicker({ region = "Texas Central Sector" }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % NETWORK_EVENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const currentEvent = NETWORK_EVENTS[currentIndex];

  return (
    <div 
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="bg-white/80 dark:bg-surface-dim/80 backdrop-blur-md rounded-2xl p-3 sm:px-5 border border-outline-variant/40 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3 transition-all hover:border-primary/30 group"
    >
      <div className="flex items-center gap-3 w-full sm:w-auto overflow-hidden">
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-red-600/10 dark:bg-red-900/40 border border-red-500/20 text-red-600 dark:text-red-400 text-[11px] font-black uppercase tracking-wider shrink-0">
          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
          <span>Live Radar Ticker</span>
        </div>
        
        <div className="flex items-center gap-2 min-w-0 flex-1 animate-fadeIn" key={currentEvent.id}>
          <span className={`material-symbols-outlined text-base shrink-0 ${currentEvent.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>
            {currentEvent.icon}
          </span>
          <p className="text-xs font-bold text-on-surface truncate">
            {currentEvent.text}
          </p>
          <span className="text-[10px] font-mono text-on-surface-variant shrink-0">
            · {currentEvent.time}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
        <div className="flex items-center gap-1">
          {NETWORK_EVENTS.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === currentIndex ? "w-4 bg-primary" : "w-1.5 bg-outline-variant/40 hover:bg-outline-variant"
              }`}
              title={`Go to event ${idx + 1}`}
            />
          ))}
        </div>

        <button
          onClick={() => setIsPaused(!isPaused)}
          className="p-1 rounded-lg hover:bg-surface-container text-on-surface-variant transition-colors flex items-center justify-center"
          title={isPaused ? "Resume auto-scroll" : "Pause auto-scroll"}
        >
          <span className="material-symbols-outlined text-sm">
            {isPaused ? "play_arrow" : "pause"}
          </span>
        </button>

        <span className="text-[10px] font-bold uppercase text-on-surface-variant border-l border-outline-variant/30 pl-2 hidden md:inline">
          {region}
        </span>
      </div>
    </div>
  );
}
