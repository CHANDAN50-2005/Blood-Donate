import React from "react";

export default function Landing({ onSelectRole, onOpenAuth, onOpenAI }) {
  const portalCards = [
    {
      id: "donor",
      title: "Blood Donor Hero",
      subtitle: "Save Lives & Earn Rewards",
      desc: "Toggle instant availability, receive AI-ranked GPS emergency alerts, track donation milestones, and earn exclusive badges.",
      icon: "volunteer_activism",
      gradient: "from-primary to-primary-container",
      bgHover: "hover:border-primary/50 hover:shadow-primary/10",
      textColor: "text-primary",
      btnText: "Enter Donor Hub",
      badge: "14,200+ Active Heroes"
    },
    {
      id: "requester",
      title: "Patient & Family Portal",
      subtitle: "Instant Emergency Broadcasts",
      desc: "In an urgent medical crisis? Broadcast an immediate blood request to local donors and trauma wards within a 15-mile radius.",
      icon: "emergency",
      gradient: "from-red-600 to-rose-700",
      bgHover: "hover:border-red-500/50 hover:shadow-red-500/10",
      textColor: "text-red-600",
      btnText: "Broadcast Alert",
      badge: "Avg 12 Min Match"
    },
    {
      id: "doctor",
      title: "Medical Practitioner",
      subtitle: "Verified Clinical Requisitions",
      desc: "Post MD-verified requisitions with highest priority, monitor active ER trauma triage, and certify completed donor transfusions.",
      icon: "stethoscope",
      gradient: "from-amber-600 to-yellow-700",
      bgHover: "hover:border-amber-500/50 hover:shadow-amber-500/10",
      textColor: "text-amber-600",
      btnText: "Access Doctor Console",
      badge: "HIPAA Compliant"
    },
    {
      id: "hospital",
      title: "Hospital Blood Bank",
      subtitle: "AI Inventory & Shortage Predictor",
      desc: "Track real-time stock across 8 blood groups, receive predictive AI depletion forecasts, and manage donor ER arrival check-ins.",
      icon: "local_hospital",
      gradient: "from-secondary to-teal-700",
      bgHover: "hover:border-secondary/50 hover:shadow-secondary/10",
      textColor: "text-secondary",
      btnText: "Hospital Console",
      badge: "52 Networked Centers"
    },
    {
      id: "admin",
      title: "System Administrator",
      subtitle: "Governance & License Verification",
      desc: "Audit network telemetry, verify hospital and doctor licenses, review flagged community chat reports, and moderate fraud.",
      icon: "admin_panel_settings",
      gradient: "from-tertiary to-purple-800",
      bgHover: "hover:border-tertiary/50 hover:shadow-tertiary/10",
      textColor: "text-tertiary",
      btnText: "Admin Center",
      badge: "Global Oversight"
    }
  ];

  return (
    <div className="space-y-16 py-8 animate-fadeIn">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-surface-container-low via-white to-primary/5 dark:from-surface-dim dark:via-surface dark:to-primary/10 rounded-3xl border border-outline-variant/40 p-8 sm:p-14 shadow-2xl max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        <div className="absolute bottom-0 left-0 -mb-12 -ml-12 w-96 h-96 bg-secondary/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 dark:bg-primary/20 border border-primary/30 text-primary text-xs font-black uppercase tracking-wider shadow-inner">
            <span className="w-2 h-2 rounded-full bg-primary animate-ping" />
            <span>Next-Generation AI Emergency Blood Platform</span>
          </div>

          <h1 className="text-3xl sm:text-6xl font-black tracking-tight text-on-surface leading-[1.1]">
            Every Second Counts When Saving Lives.{" "}
            <span className="bg-gradient-to-r from-primary via-rose-600 to-secondary bg-clip-text text-transparent">
              LifeLink Connects Heroes Instantly.
            </span>
          </h1>

          <p className="text-sm sm:text-lg text-on-surface-variant font-medium leading-relaxed max-w-2xl">
            A real-time, algorithmic emergency dispatch network uniting donors, patients, doctors, and hospitals. Equipped with predictive AI shortage forecasting and live GPS transit tracking.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onSelectRole("requester")}
              className="px-8 py-4 rounded-2xl bg-gradient-to-r from-red-600 to-rose-700 text-white font-black text-sm sm:text-base shadow-xl shadow-red-500/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-2 group"
            >
              <span className="material-symbols-outlined text-xl group-hover:scale-125 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>
                broadcast_on_personal
              </span>
              <span>Broadcast Emergency Need</span>
            </button>

            <button
              onClick={() => onSelectRole("donor")}
              className="px-8 py-4 rounded-2xl bg-white dark:bg-surface border border-outline-variant text-on-surface font-bold text-sm sm:text-base shadow-md hover:border-primary hover:text-primary hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-xl text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>
                volunteer_activism
              </span>
              <span>Become a Blood Donor</span>
            </button>

            <button
              onClick={onOpenAI}
              className="px-6 py-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 text-purple-700 dark:text-purple-300 font-bold text-sm hover:bg-purple-500/20 transition-all flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg text-purple-600 dark:text-purple-400" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
              <span>Ask AI Medical Assistant</span>
            </button>
          </div>

          {/* Live Platform Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-8 border-t border-outline-variant/30">
            <div>
              <p className="text-2xl sm:text-3xl font-black text-on-surface font-mono">24,500+</p>
              <p className="text-xs text-on-surface-variant font-bold mt-0.5">Verified Network Donors</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono">18,420</p>
              <p className="text-xs text-on-surface-variant font-bold mt-0.5">Lives Saved in 2025/26</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-primary font-mono">&lt; 12 MIN</p>
              <p className="text-xs text-on-surface-variant font-bold mt-0.5">Average ER Arrival Time</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-black text-secondary font-mono">52</p>
              <p className="text-xs text-on-surface-variant font-bold mt-0.5">Connected Trauma Centers</p>
            </div>
          </div>
        </div>
      </div>

      {/* 5-Role Interactive Portal Selector */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-black uppercase tracking-widest text-primary bg-primary/10 px-3 py-1 rounded-full">
            Role-Based Ecosystem
          </span>
          <h2 className="text-2xl sm:text-4xl font-black text-on-surface">
            Choose Your Platform Portal
          </h2>
          <p className="text-sm text-on-surface-variant font-medium">
            LifeLink provides tailored, HIPAA-compliant experiences for every participant in the medical emergency chain. Click a card to enter that portal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portalCards.map((card) => (
            <div
              key={card.id}
              onClick={() => onSelectRole(card.id)}
              className={`bg-white dark:bg-surface-dim rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/40 transition-all duration-300 cursor-pointer flex flex-col justify-between group ${card.bgHover} hover:-translate-y-1.5`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${card.gradient} text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform`}>
                    <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {card.icon}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-full bg-surface-container-low text-on-surface-variant border border-outline-variant/30">
                    {card.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-black text-on-surface group-hover:text-primary transition-colors">
                    {card.title}
                  </h3>
                  <p className={`text-xs font-extrabold mt-0.5 ${card.textColor}`}>
                    {card.subtitle}
                  </p>
                  <p className="text-xs text-on-surface-variant font-medium mt-3 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-outline-variant/20 flex items-center justify-between">
                <span className={`text-xs font-bold ${card.textColor} group-hover:translate-x-1 transition-transform flex items-center gap-1`}>
                  <span>{card.btnText}</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </span>
                <span className="text-[10px] text-on-surface-variant uppercase font-bold bg-surface-container px-2 py-0.5 rounded">
                  Portal Access
                </span>
              </div>
            </div>
          ))}

          {/* Special 6th Card: AI Triage & Help */}
          <div
            onClick={onOpenAI}
            className="bg-gradient-to-br from-purple-900 via-indigo-900 to-purple-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-purple-500/30 transition-all duration-300 cursor-pointer flex flex-col justify-between group hover:border-purple-400 hover:-translate-y-1.5"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-14 h-14 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-purple-300 flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
                  <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                    auto_awesome
                  </span>
                </div>
                <span className="text-[10px] font-mono font-extrabold px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30">
                  AI Assistant 24/7
                </span>
              </div>

              <div>
                <h3 className="text-xl font-black text-white">
                  Medical AI Triage Assistant
                </h3>
                <p className="text-xs font-extrabold text-purple-300 mt-0.5">
                  Instant Eligibility & Shortage Forecasts
                </p>
                <p className="text-xs text-purple-100/80 font-medium mt-3 leading-relaxed">
                  Have questions about tattoo deferrals, medications, fasting rules, or hospital blood shortages? Ask our intelligent medical AI instantly.
                </p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between">
              <span className="text-xs font-bold text-purple-300 group-hover:translate-x-1 transition-transform flex items-center gap-1">
                <span>Launch AI Assistant</span>
                <span className="material-symbols-outlined text-sm">smart_toy</span>
              </span>
              <span className="text-[10px] text-purple-300/80 uppercase font-bold bg-white/10 px-2 py-0.5 rounded">
                Neural v2.4
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* How LifeLink Real-Time Engine Works */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-surface-container-lowest rounded-3xl p-8 sm:p-12 border border-outline-variant/40 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h3 className="text-xl sm:text-3xl font-black text-on-surface">The 4-Step LifeLink Emergency Chain</h3>
            <p className="text-xs sm:text-sm text-on-surface-variant font-medium">
              How our algorithmic dispatch engine connects donors to critical hospital beds in under 15 minutes
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: "01", title: "Broadcast Need", desc: "Patient, family, or doctor broadcasts a critical request with blood type and units needed.", icon: "cell_tower", color: "text-red-600" },
              { step: "02", title: "AI Donor Ranking", desc: "Our engine ranks nearby available donors by blood compatibility, distance, and eligibility.", icon: "radar", color: "text-purple-600" },
              { step: "03", title: "Live GPS Tracking", desc: "Once accepted, the requester and ER doctors track the responding donor's live GPS route with ETA.", icon: "navigation", color: "text-amber-600" },
              { step: "04", title: "Transfusion Sign-Off", desc: "Hospital staff certify completion, rewarding the donor with +250 points and level badges.", icon: "how_to_reg", color: "text-emerald-600" },
            ].map((s, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-white dark:bg-surface-dim border border-outline-variant/30 space-y-3 relative">
                <span className="text-3xl font-black font-mono text-outline-variant/30 absolute top-4 right-4">{s.step}</span>
                <span className={`material-symbols-outlined text-3xl ${s.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                <h4 className="text-base font-black text-on-surface">{s.title}</h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
