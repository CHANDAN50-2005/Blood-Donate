import React, { useState } from "react";

const COMPATIBILITY_MATRIX = {
  "O-":  { donateTo: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"], receiveFrom: ["O-"], fact: "Universal Red Cell Donor! O- blood can be transfused in emergency trauma before matching." },
  "O+":  { donateTo: ["O+", "A+", "B+", "AB+"], receiveFrom: ["O-", "O+"], fact: "Most common blood type (~38% of population). Highly demanded for routine surgeries." },
  "A-":  { donateTo: ["A-", "A+", "AB-", "AB+"], receiveFrom: ["O-", "A-"], fact: "Vital for both A and AB patients. Only 6% of the population carries A- blood." },
  "A+":  { donateTo: ["A+", "AB+"], receiveFrom: ["O-", "O+", "A-", "A+"], fact: "Second most common type (~34%). Critical for cardiology and oncology units." },
  "B-":  { donateTo: ["B-", "B+", "AB-", "AB+"], receiveFrom: ["O-", "B-"], fact: "Rare type (~2% of population). Essential for patients with B or AB antigens." },
  "B+":  { donateTo: ["B+", "AB+"], receiveFrom: ["O-", "O+", "B-", "B+"], fact: "Found in roughly 9% of donors. High demand in specialized treatments." },
  "AB-": { donateTo: ["AB-", "AB+"], receiveFrom: ["O-", "A-", "B-", "AB-"], fact: "Universal Plasma Donor! Plasma from AB- donors can be given to anyone." },
  "AB+": { donateTo: ["AB+"], receiveFrom: ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"], fact: "Universal Recipient! AB+ individuals can receive whole blood from any ABO group." }
};

export default function ABOCompatibilityMatrix({ defaultType = "O+" }) {
  const [selectedType, setSelectedType] = useState(defaultType || "O+");
  const info = COMPATIBILITY_MATRIX[selectedType] || COMPATIBILITY_MATRIX["O+"];

  return (
    <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-lg rounded-3xl p-6 sm:p-8 border border-outline-variant/40 shadow-xl space-y-6 transition-all hover:shadow-2xl hover:shadow-primary/5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/20 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-wider mb-2">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>science</span>
            <span>Interactive ABO & Rh Matrix</span>
          </div>
          <h3 className="text-xl font-black text-on-surface">Who Can You Save?</h3>
          <p className="text-xs text-on-surface-variant">Select a blood group below to visualize immediate compatibility corridors</p>
        </div>
        
        {/* Blood Group Selector Pills */}
        <div className="flex flex-wrap gap-1.5 bg-surface-container-low p-1.5 rounded-2xl border border-outline-variant/30 shrink-0">
          {Object.keys(COMPATIBILITY_MATRIX).map((type) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                selectedType === type
                  ? "bg-gradient-to-tr from-red-600 to-rose-600 text-white shadow-md shadow-red-500/20 scale-105"
                  : "text-on-surface-variant hover:text-on-surface hover:bg-white dark:hover:bg-surface"
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Matrix Visualization */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Left: Can Donate To */}
        <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-1 duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
              <span>Can Donate Red Cells To</span>
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-600 text-white">
              {info.donateTo.length} Group(s)
            </span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {info.donateTo.map((t) => (
              <span
                key={t}
                className="w-10 h-10 rounded-xl bg-emerald-600 text-white font-black text-sm flex items-center justify-center shadow-md shadow-emerald-600/20 animate-scaleUp"
              >
                {t}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-medium">
            Emergency trauma responders will immediately match your blood with patients in these groups.
          </p>
        </div>

        {/* Right: Can Receive From */}
        <div className="bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800/40 rounded-2xl p-5 space-y-3 transition-all hover:-translate-y-1 duration-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-blue-800 dark:text-blue-300 flex items-center gap-1.5">
              <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>healing</span>
              <span>Can Receive Red Cells From</span>
            </span>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-blue-600 text-white">
              {info.receiveFrom.length} Group(s)
            </span>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            {info.receiveFrom.map((t) => (
              <span
                key={t}
                className="w-10 h-10 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center shadow-md shadow-blue-600/20 animate-scaleUp"
              >
                {t}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-blue-700 dark:text-blue-400 font-medium">
            In case of emergency surgery, hospitals can transfuse whole blood from these donors into your bloodstream.
          </p>
        </div>
      </div>

      {/* Clinical Fact Banner */}
      <div className="bg-surface-container-low rounded-2xl p-4 border border-outline-variant/30 flex items-start gap-3">
        <span className="material-symbols-outlined text-2xl text-amber-600 shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>
          lightbulb
        </span>
        <div className="text-xs">
          <span className="font-bold text-on-surface">Clinical Hematology Fact: </span>
          <span className="text-on-surface-variant font-medium">{info.fact}</span>
          <div className="mt-1 text-[11px] font-mono text-primary font-bold">
            ⚡ Recommended recovery window between whole blood donations: Exactly 56 days (8 weeks).
          </div>
        </div>
      </div>
    </div>
  );
}
