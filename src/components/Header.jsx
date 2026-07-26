import React, { useState } from "react";

const ROLE_CONFIG = {
  donor:    { label: "Donor",    icon: "volunteer_activism", color: "text-primary"   },
  hospital: { label: "Hospital", icon: "local_hospital",     color: "text-secondary" },
  admin:    { label: "Admin",    icon: "admin_panel_settings",color: "text-tertiary"  },
};

const NAV_ITEMS_BY_ROLE = {
  donor:    [{ id: "home",     label: "Home"     }, { id: "search", label: "Search"  }, { id: "request", label: "Request" }, { id: "profile", label: "Profile" }],
  hospital: [{ id: "hospital-console", label: "Console" }, { id: "home", label: "Dashboard" }],
  admin:    [{ id: "admin",    label: "Analytics" }, { id: "home",  label: "Overview" }],
};

export default function Header({
  activeView, setActiveView, user, onResetData,
  appRole, onSwitchRole,
  notifCount, onOpenNotif,
}) {
  const [showDropdown, setShowDropdown] = useState(false);
  const navItems = NAV_ITEMS_BY_ROLE[appRole] || NAV_ITEMS_BY_ROLE.donor;
  const roleInfo = ROLE_CONFIG[appRole] || ROLE_CONFIG.donor;

  return (
    <header className="fixed top-0 w-full z-50 bg-surface dark:bg-surface-dim shadow-sm shadow-primary/5 h-16 border-b border-outline-variant/10">
      <nav className="flex items-center justify-between px-gutter h-full w-full max-w-7xl mx-auto">
        {/* Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 active:scale-98 transition-all" onClick={() => setActiveView("home")}>
          <span className="material-symbols-outlined text-primary font-headline-md text-headline-md" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
          <span className="font-headline-md text-headline-md font-extrabold text-primary dark:text-primary-fixed-dim tracking-tight">VitalPulse</span>
          {/* Role badge */}
          <span className={`hidden sm:flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-surface-container-high ${roleInfo.color}`}>
            <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>{roleInfo.icon}</span>
            {roleInfo.label}
          </span>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8">
          {navItems.map(item => (
            <button key={item.id} onClick={() => setActiveView(item.id)}
              className={`font-label-md text-label-md transition-all hover:opacity-80 ${
                activeView === item.id ? "text-primary font-bold border-b-2 border-primary pb-1" : "text-on-surface-variant"
              }`}>
              {item.label}
            </button>
          ))}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3 relative">
          {/* Notification Bell */}
          <button
            onClick={onOpenNotif}
            className="relative w-10 h-10 rounded-full bg-surface-container-high flex items-center justify-center hover:opacity-80 active:scale-95 transition-all text-on-surface-variant"
          >
            <span className="material-symbols-outlined">notifications</span>
            {notifCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-error text-white text-[9px] font-extrabold rounded-full flex items-center justify-center animate-notifPop">
                {notifCount > 9 ? "9+" : notifCount}
              </span>
            )}
          </button>

          {/* Avatar */}
          <div className="w-10 h-10 rounded-full border-2 border-primary overflow-hidden cursor-pointer hover:scale-105 active:scale-95 transition-all"
            onClick={() => setShowDropdown(!showDropdown)}>
            <img className="w-full h-full object-cover" alt="User avatar" src={user.avatarUrl} />
          </div>

          {/* Dropdown */}
          {showDropdown && (
            <div className="absolute right-0 top-14 w-60 bg-white border border-outline-variant/30 rounded-lg shadow-xl py-2 z-50 animate-fadeIn">
              <div className="px-4 py-2 border-b border-outline-variant/20">
                <p className="font-bold text-on-surface text-sm">{user.name}</p>
                <p className="text-xs text-on-surface-variant">{user.email}</p>
                <span className={`inline-flex items-center gap-1 text-[10px] font-bold mt-1 ${roleInfo.color}`}>
                  <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>{roleInfo.icon}</span>
                  {roleInfo.label} Role
                </span>
              </div>
              {/* Nav quick links */}
              {[
                { label: "My Profile",    icon: "person",       view: "profile"  },
                { label: "Donor Card",    icon: "qr_code_2",    view: "donor-card" },
                { label: "Request Blood", icon: "campaign",     view: "request"  },
              ].map(item => (
                <button key={item.view} onClick={() => { setActiveView(item.view); setShowDropdown(false); }}
                  className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-container-low transition-colors flex items-center gap-2">
                  <span className="material-symbols-outlined text-sm">{item.icon}</span>
                  {item.label}
                </button>
              ))}
              {/* Role switcher */}
              <div className="border-t border-outline-variant/20 my-1 px-4 py-1">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase">Switch Role</p>
              </div>
              {Object.entries(ROLE_CONFIG).map(([role, cfg]) => (
                <button key={role}
                  onClick={() => { onSwitchRole(role); setShowDropdown(false); }}
                  className={`w-full text-left px-4 py-2 text-sm hover:bg-surface-container-low transition-colors flex items-center gap-2 ${
                    appRole === role ? "font-bold" : ""
                  }`}>
                  <span className={`material-symbols-outlined text-sm ${cfg.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{cfg.icon}</span>
                  <span className={appRole === role ? cfg.color : "text-on-surface"}>{cfg.label}</span>
                  {appRole === role && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
                </button>
              ))}
              <div className="border-t border-outline-variant/20 my-1" />
              <button onClick={() => { onResetData(); setShowDropdown(false); }}
                className="w-full text-left px-4 py-2 text-sm text-error hover:bg-error/5 transition-colors flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">restart_alt</span>
                Reset Mock Data
              </button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}
