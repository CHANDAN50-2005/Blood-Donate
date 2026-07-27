import React from "react";

export default function Footer({ activeView, setActiveView, currentView, onNavigate }) {
  const current = activeView || currentView || "landing";
  const handleNav = (id) => {
    const nav = setActiveView || onNavigate;
    if (nav) {
      if (id === "home") nav("landing");
      else if (id === "search") nav("search");
      else if (id === "request") nav("requester");
      else if (id === "profile") nav("profile");
      else nav(id);
    }
  };

  const footerItems = [
    { id: "home", label: "Home", icon: "dashboard", match: ["landing", "home", "dashboard"] },
    { id: "search", label: "Search", icon: "location_on", match: ["search", "map"] },
    { id: "request", label: "Request", icon: "emergency", match: ["requester", "request", "flow"] },
    { id: "profile", label: "Profile", icon: "person", match: ["profile", "settings"] }
  ];

  return (
    <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-4 pt-2 bg-white dark:bg-surface-container-lowest z-50 rounded-t-lg shadow-[0_-4px_20px_0_rgba(183,19,26,0.05)] md:hidden border-t border-outline-variant/30">
      {footerItems.map((item) => {
        const isActive = item.match.includes(current);
        return (
          <button
            key={item.id}
            onClick={() => handleNav(item.id)}
            className={`flex flex-col items-center justify-center p-2 transition-all duration-300 ${
              isActive
                ? "bg-primary-container text-on-primary-container rounded-xl px-4 py-1.5 scale-105 shadow-sm"
                : "text-on-surface-variant hover:bg-surface-container-high"
            }`}
          >
            <span 
              className="material-symbols-outlined"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}
            >
              {item.icon}
            </span>
            <span className="font-label-md text-[10px] mt-0.5 font-bold">{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
