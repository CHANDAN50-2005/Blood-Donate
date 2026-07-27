import React, { useState, useEffect } from "react";

const ROLE_BADGES = {
  donor:     { label: "Donor Portal",      icon: "volunteer_activism", bg: "bg-primary/10 text-primary border-primary/20",     hover: "hover:bg-primary/20" },
  requester: { label: "Requester Portal",  icon: "emergency",          bg: "bg-red-500/10 text-red-600 border-red-500/20",      hover: "hover:bg-red-500/20" },
  doctor:    { label: "Doctor Console",    icon: "stethoscope",        bg: "bg-amber-500/10 text-amber-700 border-amber-500/20",  hover: "hover:bg-amber-500/20" },
  hospital:  { label: "Hospital Center",   icon: "local_hospital",     bg: "bg-secondary/10 text-secondary border-secondary/20", hover: "hover:bg-secondary/20" },
  admin:     { label: "System Admin",      icon: "admin_panel_settings",bg: "bg-tertiary/10 text-tertiary border-tertiary/20",   hover: "hover:bg-tertiary/20" },
};

export default function Header({
  activeTab,
  setActiveTab,
  currentView,
  onNavigate,
  appRole,
  setAppRole,
  user,
  onOpenAuth,
  onLogout,
  onOpenAI,
  unreadCount = 0,
  isSocketConnected = true
}) {
  const [isDark, setIsDark] = useState(() => localStorage.getItem("lifelink_theme") === "dark");
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
      localStorage.setItem("lifelink_theme", "dark");
    } else {
      root.classList.remove("dark");
      localStorage.setItem("lifelink_theme", "light");
    }
  }, [isDark]);

  const currentTab = activeTab || currentView || "landing";
  const currentRole = appRole || user?.role || "donor";
  const currentRoleBadge = ROLE_BADGES[currentRole] || ROLE_BADGES.donor;

  const handleNav = (target) => {
    const nav = setActiveTab || onNavigate;
    if (nav) {
      nav(target);
    }
  };

  const handleRoleChange = (key) => {
    if (setAppRole) setAppRole(key);
    setShowRoleMenu(false);
    if (key === "donor") handleNav("dashboard");
    else if (key === "requester") handleNav("requester");
    else if (key === "doctor") handleNav("doctor");
    else if (key === "hospital") handleNav("hospital");
    else if (key === "admin") handleNav("admin");
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md border-b border-outline-variant/30 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo & Live Pulse */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => handleNav("landing")}
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary via-primary-container to-secondary flex items-center justify-center text-white shadow-md shadow-primary/20 group-hover:scale-105 transition-transform">
              <span className="material-symbols-outlined text-2xl animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>
                bloodtype
              </span>
            </div>
            <div className="flex flex-col text-left">
              <div className="flex items-center gap-1.5">
                <span className="font-black text-lg tracking-tight bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  LifeLink
                </span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20">
                  2.0 Pro
                </span>
              </div>
              <span className="text-[10px] text-on-surface-variant font-semibold -mt-1 hidden sm:inline">
                Emergency Blood Response
              </span>
            </div>
          </button>

          {/* WebSocket Status */}
          <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-low border border-outline-variant/40 text-[11px] font-bold text-on-surface-variant ml-2" title="Real-time WebSocket connection status">
            <span className={`w-2 h-2 rounded-full ${isSocketConnected ? "bg-emerald-500 animate-ping" : "bg-amber-500"}`} />
            <span className={`w-2 h-2 rounded-full ${isSocketConnected ? "bg-emerald-500 -ml-3" : "bg-amber-500 -ml-3"}`} />
            <span>{isSocketConnected ? "Live Network" : "Reconnecting..."}</span>
          </div>
        </div>

        {/* Navigation Tabs (Dynamic per Role) */}
        <nav className="hidden lg:flex items-center gap-1 bg-surface-container-low p-1 rounded-2xl border border-outline-variant/30">
          <button
            onClick={() => handleNav("landing")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              currentTab === "landing" ? "bg-white dark:bg-surface text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-base">home</span>
            <span>Home</span>
          </button>

          {currentRole === "donor" && (
            <>
              <button
                onClick={() => handleNav("dashboard")}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  currentTab === "dashboard" ? "bg-white dark:bg-surface text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-base">dashboard</span>
                <span>Donor Hub</span>
              </button>
            </>
          )}

          {currentRole === "requester" && (
            <button
              onClick={() => handleNav("requester")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentTab === "requester" ? "bg-white dark:bg-surface text-red-600 shadow-sm" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
              <span>Emergency Broadcast</span>
            </button>
          )}

          {currentRole === "doctor" && (
            <button
              onClick={() => handleNav("doctor")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentTab === "doctor" ? "bg-white dark:bg-surface text-amber-600 shadow-sm" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-base">verified</span>
              <span>Doctor Console</span>
            </button>
          )}

          {currentRole === "hospital" && (
            <button
              onClick={() => handleNav("hospital")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentTab === "hospital" ? "bg-white dark:bg-surface text-secondary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-base">domain</span>
              <span>Hospital Inventory</span>
            </button>
          )}

          {currentRole === "admin" && (
            <button
              onClick={() => handleNav("admin")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentTab === "admin" ? "bg-white dark:bg-surface text-tertiary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-symbols-outlined text-base">shield_person</span>
              <span>Admin Center</span>
            </button>
          )}

          <button
            onClick={() => handleNav("search")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              currentTab === "search" ? "bg-white dark:bg-surface text-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            <span className="material-symbols-outlined text-base">explore</span>
            <span>Live Radar Map</span>
          </button>
        </nav>

        {/* Right Side Actions: Role Switcher, Theme, AI FAQ, Auth */}
        <div className="flex items-center gap-2.5">
          
          {/* AI Assistant Button */}
          <button
            onClick={onOpenAI}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600/10 to-indigo-600/10 border border-purple-500/30 text-purple-700 dark:text-purple-300 hover:bg-purple-600/20 text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm group"
            title="AI Medical Assistant & FAQ Triage"
          >
            <span className="material-symbols-outlined text-base text-purple-600 dark:text-purple-400 group-hover:rotate-12 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>
              auto_awesome
            </span>
            <span className="hidden sm:inline">AI Assistant</span>
          </button>

          {/* Role Switcher Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowRoleMenu(!showRoleMenu)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${currentRoleBadge.bg} ${currentRoleBadge.hover}`}
              title="Switch Active Platform Role"
            >
              <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                {currentRoleBadge.icon}
              </span>
              <span className="hidden md:inline">{currentRoleBadge.label}</span>
              <span className="material-symbols-outlined text-sm">expand_more</span>
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-surface-dim rounded-2xl shadow-xl border border-outline-variant/40 p-2 z-50 animate-scaleUp">
                <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider px-2 py-1">
                  Switch Portal Role (5 Roles)
                </p>
                <div className="space-y-1 mt-1">
                  {Object.entries(ROLE_BADGES).map(([key, badge]) => (
                    <button
                      key={key}
                      onClick={() => handleRoleChange(key)}
                      className={`w-full px-3 py-2 rounded-xl text-left text-xs font-bold flex items-center gap-2 transition-all ${
                        currentRole === key ? badge.bg : "text-on-surface hover:bg-surface-container-low"
                      }`}
                    >
                      <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {badge.icon}
                      </span>
                      <span>{badge.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Dark / Light Theme Toggle */}
          <button
            onClick={() => setIsDark(!isDark)}
            className="p-2 rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface-variant hover:text-primary transition-colors focus:outline-none"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            <span className="material-symbols-outlined text-base">
              {isDark ? "light_mode" : "dark_mode"}
            </span>
          </button>

          {/* Authentication Button / User Profile */}
          {user ? (
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 pl-2 pr-3 py-1 rounded-xl bg-surface-container-low border border-outline-variant/40 hover:border-primary/40 transition-all"
              >
                <img
                  src={user.avatarUrl || "https://i.pravatar.cc/150?u=user"}
                  alt={user.name}
                  className="w-7 h-7 rounded-lg object-cover border border-primary/20"
                />
                <div className="text-left hidden sm:block">
                  <p className="text-xs font-bold text-on-surface leading-tight truncate max-w-[100px]">{user.name}</p>
                  <p className="text-[10px] text-primary font-extrabold">{user.bloodType || "O+"}</p>
                </div>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-surface-dim rounded-2xl shadow-xl border border-outline-variant/40 p-2 z-50 animate-scaleUp">
                  <div className="px-3 py-2 border-b border-outline-variant/20 mb-1">
                    <p className="text-xs font-bold text-on-surface truncate">{user.name}</p>
                    <p className="text-[10px] text-on-surface-variant truncate">{user.email}</p>
                  </div>
                  <button
                    onClick={() => { setShowUserMenu(false); handleNav("profile"); }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-on-surface hover:bg-surface-container-low flex items-center gap-2"
                  >
                    <span className="material-symbols-outlined text-base">person</span>
                    <span>My Profile & Settings</span>
                  </button>
                  <button
                    onClick={() => { setShowUserMenu(false); if (onLogout) onLogout(); }}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs font-semibold text-error hover:bg-error/10 flex items-center gap-2 mt-1"
                  >
                    <span className="material-symbols-outlined text-base">logout</span>
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-md shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-base">login</span>
              <span>Sign In / Join</span>
            </button>
          )}

        </div>

      </div>
    </header>
  );
}
