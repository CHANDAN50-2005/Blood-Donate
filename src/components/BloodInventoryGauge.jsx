import React, { useEffect, useRef } from "react";

/** Animated SVG circular gauge for blood inventory levels */
export default function BloodInventoryGauge({ bloodType, units, capacity, size = 80 }) {
  const pct     = Math.min(1, units / Math.max(1, capacity));
  const radius  = 30;
  const circ    = 2 * Math.PI * radius;  // ≈ 188.5
  const offset  = circ - pct * circ;

  const color =
    pct >= 0.7 ? "#006a62" :
    pct >= 0.4 ? "#d97706" :
                 "#b7131a";

  const label =
    pct >= 0.7 ? "Good"   :
    pct >= 0.4 ? "Low"    :
                 "Critical";

  return (
    <div className="flex flex-col items-center gap-1">
      <svg width={size} height={size} viewBox="0 0 80 80" className="overflow-visible">
        {/* Track */}
        <circle
          cx="40" cy="40" r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="8"
          className="text-surface-container-high"
        />
        {/* Fill */}
        <circle
          cx="40" cy="40" r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          transform="rotate(-90 40 40)"
          style={{
            transition: "stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)",
          }}
        />
        {/* Center text */}
        <text x="40" y="36" textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>
          {units}
        </text>
        <text x="40" y="50" textAnchor="middle" fontSize="8" fill="#5b403d">
          units
        </text>
      </svg>
      <span className="font-bold text-sm text-on-surface">{bloodType}</span>
      <span
        className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
        style={{ background: `${color}18`, color }}
      >
        {label}
      </span>
    </div>
  );
}
