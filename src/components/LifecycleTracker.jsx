import React from "react";

const STEPS = [
  { id: "posted",   label: "Posted",   icon: "campaign"        },
  { id: "matched",  label: "Matched",  icon: "person_check"    },
  { id: "en_route", label: "En Route", icon: "directions_car"  },
  { id: "arrived",  label: "Arrived",  icon: "local_hospital"  },
  { id: "complete", label: "Complete", icon: "check_circle"    },
];

const ORDER = STEPS.map(s => s.id);

/** Horizontal stepper for donation request lifecycle */
export default function LifecycleTracker({ currentState = "posted", compact = false }) {
  const currentIdx = ORDER.indexOf(currentState);

  return (
    <div className="flex items-center w-full">
      {STEPS.map((step, idx) => {
        const isDone    = idx < currentIdx;
        const isCurrent = idx === currentIdx;
        const isPending = idx > currentIdx;

        return (
          <React.Fragment key={step.id}>
            {/* Step node */}
            <div className="flex flex-col items-center flex-shrink-0">
              <div
                className={`flex items-center justify-center rounded-full transition-all duration-300 ${
                  compact ? "w-8 h-8" : "w-10 h-10"
                } ${
                  isDone    ? "bg-secondary text-white shadow-sm" :
                  isCurrent ? "bg-primary text-white shadow-md shadow-primary/30 animate-pulse-urgent" :
                              "bg-surface-container-high text-on-surface-variant"
                }`}
              >
                <span
                  className={`material-symbols-outlined ${compact ? "text-sm" : "text-base"}`}
                  style={{ fontVariationSettings: isDone || isCurrent ? "'FILL' 1" : "'FILL' 0" }}
                >
                  {isDone ? "check" : step.icon}
                </span>
              </div>
              {!compact && (
                <span className={`mt-1 text-[10px] font-bold text-center leading-tight max-w-[56px] ${
                  isCurrent ? "text-primary" : isDone ? "text-secondary" : "text-on-surface-variant"
                }`}>
                  {step.label}
                </span>
              )}
            </div>

            {/* Connector */}
            {idx < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-1 rounded-full transition-all duration-500 ${
                idx < currentIdx ? "bg-secondary" : "bg-outline-variant/40"
              }`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
