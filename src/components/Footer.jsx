import React from "react";

export default function Footer({ activeView, setActiveView }) {
  const footerItems = [
    { id: "home", label: "Home", icon: "dashboard" },
    { id: "search", label: "Search", icon: "location_on" },
    { id: "request", label: "Request", icon: "emergency" },
    { id: "profile", label: "Profile", icon: "person" }
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-4 pt-2 bg-white dark:bg-surface-container-lowest z-50 rounded-t-lg shadow-[0_-4px_20px_0_rgba(183,19,26,0.05)] md:hidden">
      {footerItems.map((item) => {
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id)}
            className={`flex flex-col items-center justify-center p-2 transition-all duration-300 ${
              isActive
                ? "bg-primary-container text-on-primary-container rounded-xl px-4 py-1.5 scale-105"
                : "text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            <span 
              className="material-symbols-outlined"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span className="font-label-md text-[10px] mt-0.5">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
