import React, { useEffect } from "react";

export default function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const iconName = type === "success" ? "check_circle" : type === "error" ? "error" : "info";
  const borderColor = type === "success" ? "border-secondary" : type === "error" ? "border-error" : "border-primary";
  const iconColor = type === "success" ? "text-secondary" : type === "error" ? "text-error" : "text-primary";

  return (
    <div className={`fixed top-20 right-4 z-50 flex items-center gap-3 bg-white/90 backdrop-blur-md px-6 py-4 rounded-lg border-l-4 ${borderColor} shadow-xl animate-slideIn max-w-sm`}>
      <span className={`material-symbols-outlined ${iconColor} text-2xl`}>
        {iconName}
      </span>
      <p className="text-on-surface text-sm font-semibold">{message}</p>
      <button 
        onClick={onClose} 
        className="ml-auto text-on-surface-variant hover:text-on-surface text-sm"
      >
        <span className="material-symbols-outlined text-lg">close</span>
      </button>
    </div>
  );
}
