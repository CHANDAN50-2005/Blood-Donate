import React, { useEffect, useRef } from "react";

const TYPE_STYLES = {
  critical: { bg: "bg-error/10",      icon: "text-error",     border: "border-error/20"      },
  match:    { bg: "bg-secondary/10",  icon: "text-secondary", border: "border-secondary/20"  },
  badge:    { bg: "bg-amber-50",      icon: "text-amber-500", border: "border-amber-200"     },
  schedule: { bg: "bg-primary/5",     icon: "text-primary",   border: "border-primary/20"    },
  points:   { bg: "bg-amber-50",      icon: "text-amber-500", border: "border-amber-200"     },
};

/** Slide-in notification panel from the right side */
export default function NotificationPanel({ notifications, onClose, onDismiss, onDismissAll }) {
  const panelRef = useRef(null);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [onClose]);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-[2px]" onClick={onClose} />

      {/* Panel */}
      <div
        ref={panelRef}
        className="fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 flex flex-col animate-slideFromRight notification-panel"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-outline-variant/20">
          <div>
            <h2 className="font-bold text-on-surface text-lg">Notifications</h2>
            {unreadCount > 0 && (
              <p className="text-xs text-on-surface-variant mt-0.5">{unreadCount} unread</p>
            )}
          </div>
          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                onClick={onDismissAll}
                className="text-xs text-primary font-bold hover:underline"
              >
                Mark all read
              </button>
            )}
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center hover:bg-surface-container-highest transition-colors"
            >
              <span className="material-symbols-outlined text-sm text-on-surface-variant">close</span>
            </button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-5xl mb-3 opacity-30">notifications_off</span>
              <p className="text-sm">No notifications yet.</p>
            </div>
          ) : (
            notifications.map((n, idx) => {
              const style = TYPE_STYLES[n.type] || TYPE_STYLES.schedule;
              return (
                <div
                  key={n.id}
                  className={`relative flex gap-4 p-4 rounded-xl border transition-all animate-notifPop ${
                    n.read
                      ? "bg-surface-container-lowest border-outline-variant/10 opacity-70"
                      : `${style.bg} ${style.border}`
                  }`}
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {/* Unread dot */}
                  {!n.read && (
                    <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-primary" />
                  )}

                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center ${style.bg}`}>
                    <span className={`material-symbols-outlined text-lg ${style.icon}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                      {n.icon}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm text-on-surface leading-tight">{n.title}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">{n.body}</p>
                    <p className="text-[10px] text-on-surface-variant/60 mt-1.5">{n.time}</p>
                  </div>

                  {/* Dismiss */}
                  <button
                    onClick={() => onDismiss(n.id)}
                    className="flex-shrink-0 self-start mt-0.5 text-on-surface-variant/40 hover:text-on-surface-variant transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">close</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-outline-variant/20 bg-surface-container-low">
          <p className="text-xs text-center text-on-surface-variant">
            Powered by VitalPulse real-time alerts
          </p>
        </div>
      </div>
    </>
  );
}
