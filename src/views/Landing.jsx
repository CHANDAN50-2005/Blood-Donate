import React, { useState } from "react";

const ROLES = [
  {
    id: "donor",
    icon: "volunteer_activism",
    title: "Donor / Patient",
    subtitle: "Individual Hero",
    description: "Track your donations, respond to emergency requests, earn badges, and manage your health profile.",
    features: ["Emergency alerts", "Donation history", "Digital donor card", "Reward points & leaderboard"],
    gradient: "from-primary to-primary-container",
    bg: "bg-primary/5",
    border: "border-primary/20",
    accent: "text-primary",
    cta: "Enter as Donor"
  },
  {
    id: "hospital",
    icon: "local_hospital",
    title: "Hospital / Medical Center",
    subtitle: "Verified Institution",
    description: "Broadcast emergency blood requests, monitor live inventory levels, and coordinate your staff.",
    features: ["Request console", "Live inventory gauges", "Staff management", "Donor matching engine"],
    gradient: "from-secondary to-secondary/70",
    bg: "bg-secondary/5",
    border: "border-secondary/20",
    accent: "text-secondary",
    cta: "Enter as Hospital"
  },
  {
    id: "admin",
    icon: "admin_panel_settings",
    title: "System Admin",
    subtitle: "Regional Coordinator",
    description: "Approve hospital credentials, monitor analytics, manage dispute tickets, and forecast shortages.",
    features: ["Hospital approvals", "Analytics dashboard", "Moderation tools", "Shortage forecasting"],
    gradient: "from-tertiary to-tertiary-container",
    bg: "bg-tertiary-fixed/30",
    border: "border-tertiary-fixed",
    accent: "text-tertiary",
    cta: "Enter as Admin"
  }
];

export default function Landing({ onSelectRole }) {
  const [hoveredRole, setHoveredRole] = useState(null);
  const [selecting, setSelecting]     = useState(null);

  const handleSelect = (roleId) => {
    setSelecting(roleId);
    setTimeout(() => onSelectRole(roleId), 500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a0a0a] via-[#2d0f10] to-[#1a0a0a] flex flex-col overflow-hidden relative">
      {/* Animated background grid */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#ff5252 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Floating orbs */}
      <div className="absolute top-[-10%] left-[-5%] w-96 h-96 rounded-full bg-primary/20 blur-3xl pointer-events-none animate-pulse" />
      <div className="absolute bottom-[-5%] right-[-5%] w-80 h-80 rounded-full bg-secondary/15 blur-3xl pointer-events-none animate-pulse" style={{ animationDelay: "1s" }} />
      <div className="absolute top-[40%] right-[15%] w-64 h-64 rounded-full bg-primary/10 blur-2xl pointer-events-none animate-pulse" style={{ animationDelay: "2s" }} />

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between px-8 py-6">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/40">
            <span className="material-symbols-outlined text-white text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
          </div>
          <span className="text-white font-extrabold text-xl tracking-tight">VitalPulse</span>
        </div>
        <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full border border-white/10">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white/80 text-xs font-semibold">45.2k donors online</span>
        </div>
      </header>

      {/* Hero */}
      <div className="relative z-10 text-center pt-10 pb-16 px-6 animate-fadeIn">
        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 px-4 py-1.5 rounded-full mb-6">
          <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
          <span className="text-white/80 text-xs font-semibold">Real-Time Blood Donation Network</span>
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-4 leading-tight tracking-tight">
          Every Drop<br />
          <span className="bg-gradient-to-r from-primary to-red-400 bg-clip-text text-transparent">
            Saves a Life
          </span>
        </h1>
        <p className="text-white/60 text-lg max-w-xl mx-auto leading-relaxed">
          Connect donors, hospitals, and coordinators in real time. Choose your role to get started.
        </p>
      </div>

      {/* Role Cards */}
      <div className="relative z-10 flex-1 px-6 pb-12">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {ROLES.map((role, idx) => {
            const isHovered  = hoveredRole === role.id;
            const isSelecting = selecting === role.id;
            return (
              <div
                key={role.id}
                onMouseEnter={() => setHoveredRole(role.id)}
                onMouseLeave={() => setHoveredRole(null)}
                onClick={() => handleSelect(role.id)}
                className={`relative flex flex-col p-6 rounded-2xl border backdrop-blur-sm cursor-pointer transition-all duration-300 animate-fadeIn group ${
                  isSelecting
                    ? "scale-95 opacity-50"
                    : isHovered
                    ? "scale-[1.03] shadow-2xl"
                    : "scale-100"
                } ${role.bg} ${role.border}`}
                style={{
                  animationDelay: `${idx * 120}ms`,
                  background: isHovered
                    ? `linear-gradient(135deg, rgba(255,255,255,0.12), rgba(255,255,255,0.06))`
                    : `rgba(255,255,255,0.06)`,
                  boxShadow: isHovered ? `0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px rgba(255,255,255,0.1)` : "none"
                }}
              >
                {/* Role icon */}
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${role.gradient} flex items-center justify-center mb-5 shadow-lg transition-transform duration-300 ${isHovered ? "scale-110" : ""}`}>
                  <span className="material-symbols-outlined text-white text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    {role.icon}
                  </span>
                </div>

                {/* Text */}
                <div className="mb-5">
                  <p className="text-white/50 text-xs font-bold uppercase tracking-widest mb-1">{role.subtitle}</p>
                  <h2 className="text-white text-xl font-bold mb-3">{role.title}</h2>
                  <p className="text-white/60 text-sm leading-relaxed">{role.description}</p>
                </div>

                {/* Features */}
                <ul className="space-y-2 mb-6 flex-1">
                  {role.features.map(f => (
                    <li key={f} className="flex items-center gap-2.5 text-white/70 text-sm">
                      <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${role.gradient} flex items-center justify-center flex-shrink-0`}>
                        <span className="material-symbols-outlined text-white text-[10px]" style={{ fontVariationSettings: "'FILL' 1" }}>check</span>
                      </div>
                      {f}
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <button
                  className={`w-full py-3 rounded-xl font-bold text-white text-sm transition-all duration-200 bg-gradient-to-r ${role.gradient} shadow-lg ${isHovered ? "shadow-2xl" : ""}`}
                >
                  {isSelecting ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin-fast" />
                      Entering...
                    </span>
                  ) : (
                    <span className="flex items-center justify-center gap-2">
                      {role.cta}
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        {/* Footer note */}
        <p className="text-center text-white/30 text-xs mt-8">
          This is a high-fidelity prototype — role switching is available anytime via the header menu.
        </p>
      </div>
    </div>
  );
}
