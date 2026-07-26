import React, { useState } from "react";

const SEVERITY_STYLES = {
  high:   { bg: "bg-error/10",      text: "text-error",    border: "border-error/20"    },
  medium: { bg: "bg-amber-50",      text: "text-amber-600", border: "border-amber-200"  },
  low:    { bg: "bg-secondary/10",  text: "text-secondary", border: "border-secondary/20"}
};

// Lightweight inline bar chart using divs
function BarChart({ data, labels, color = "#b7131a", maxVal }) {
  const max = maxVal || Math.max(...data, 1);
  return (
    <div className="flex items-end gap-1.5 h-24 mt-2">
      {data.map((val, idx) => (
        <div key={idx} className="flex-1 flex flex-col items-center gap-1">
          <div className="relative w-full flex items-end justify-center" style={{ height: "72px" }}>
            <div
              className="w-full rounded-t-sm transition-all duration-700"
              style={{
                height: `${Math.round((val / max) * 72)}px`,
                background: `${color}`,
                opacity: idx === data.length - 1 ? 1 : 0.6 + (idx / data.length) * 0.4,
              }}
            />
          </div>
          {labels?.[idx] && (
            <span className="text-[9px] text-on-surface-variant/60">{labels[idx]}</span>
          )}
        </div>
      ))}
    </div>
  );
}

// Donut chart using SVG
function DonutChart({ segments, total }) {
  const radius  = 40;
  const circ    = 2 * Math.PI * radius;
  const colors  = ["#b7131a","#006a62","#805200","#d97706","#0ea5e9","#8b5cf6","#ec4899","#64748b"];
  let offset    = 0;

  return (
    <div className="flex items-center gap-6">
      <svg width="100" height="100" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#e6e2df" strokeWidth="12" />
        {segments.map(([label, pct], idx) => {
          const dashLen  = (pct / 100) * circ;
          const dashGap  = circ - dashLen;
          const currOff  = circ - offset;
          offset += dashLen;
          return (
            <circle key={label} cx="50" cy="50" r={radius} fill="none"
              stroke={colors[idx % colors.length]} strokeWidth="12"
              strokeDasharray={`${dashLen} ${dashGap}`}
              strokeDashoffset={currOff}
              transform="rotate(-90 50 50)"
              style={{ transition: "stroke-dashoffset 1s ease" }}
            />
          );
        })}
        <text x="50" y="46" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1c1b1a">{total}</text>
        <text x="50" y="58" textAnchor="middle" fontSize="8" fill="#5b403d">total</text>
      </svg>
      <div className="space-y-1.5 flex-1">
        {segments.slice(0, 5).map(([label, pct], idx) => (
          <div key={label} className="flex items-center gap-2 text-xs">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: colors[idx % colors.length] }} />
            <span className="text-on-surface font-semibold">{label}</span>
            <span className="text-on-surface-variant ml-auto">{pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboard({ adminData, onApprove, onReject, onDismissFlag }) {
  const [activeTab,   setActiveTab]   = useState("overview");
  const [approvals,   setApprovals]   = useState(adminData.pendingApprovals);
  const [flags,       setFlags]       = useState(adminData.flaggedItems);
  const [liveCounter, setLiveCounter] = useState(1284);

  // Simulated live counter
  React.useEffect(() => {
    const t = setInterval(() => setLiveCounter(c => c + Math.floor(Math.random() * 3)), 4000);
    return () => clearInterval(t);
  }, []);

  const monthLabels = ["J","F","M","A","M","J","J","A","S","O","N","D"];
  const btSegments  = Object.entries(adminData.analytics.bloodTypeBreakdown);

  const handleApprove = (id) => {
    setApprovals(prev => prev.filter(a => a.id !== id));
    onApprove?.(id);
  };
  const handleReject = (id) => {
    setApprovals(prev => prev.filter(a => a.id !== id));
    onReject?.(id);
  };
  const handleDismissFlag = (id) => {
    setFlags(prev => prev.filter(f => f.id !== id));
    onDismissFlag?.(id);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <section className="relative bg-gradient-to-br from-tertiary/5 via-surface-container-lowest to-tertiary/5 rounded-2xl p-6 border border-tertiary-fixed overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
          <span className="material-symbols-outlined text-[240px] text-tertiary" style={{ fontVariationSettings: "'FILL' 1" }}>admin_panel_settings</span>
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <div className="w-10 h-10 rounded-xl bg-tertiary text-white flex items-center justify-center">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>admin_panel_settings</span>
              </div>
              <div>
                <h1 className="font-headline-md text-headline-md text-on-surface">{adminData.name}</h1>
                <p className="text-xs text-on-surface-variant">Region: {adminData.region}</p>
              </div>
            </div>
          </div>
          {/* Live counter */}
          <div className="flex items-center gap-3 bg-white rounded-xl px-5 py-3 border border-outline-variant/20 shadow-sm">
            <div className="w-2.5 h-2.5 rounded-full bg-green-400 animate-pulse flex-shrink-0" />
            <div>
              <p className="text-[10px] text-on-surface-variant uppercase font-bold">Lives Saved (Live)</p>
              <p className="font-extrabold text-2xl text-primary">{liveCounter.toLocaleString()}</p>
            </div>
          </div>
        </div>

        {/* Quick stats row */}
        <div className="relative z-10 grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          {[
            { label: "Active Donors",   value: adminData.analytics.activeDonors.toLocaleString(),  icon: "group",         color: "text-primary" },
            { label: "Partner Hospitals",value: adminData.analytics.activeHospitals,               icon: "local_hospital", color: "text-secondary" },
            { label: "Fulfillment Rate", value: `${adminData.analytics.fulfillmentRate}%`,          icon: "trending_up",   color: "text-green-600" },
            { label: "Avg Response",     value: adminData.analytics.avgResponseTime,                icon: "timer",         color: "text-amber-600" },
          ].map(s => (
            <div key={s.label} className="bg-white/70 backdrop-blur-sm rounded-xl p-3 border border-outline-variant/10">
              <div className="flex items-center gap-2 mb-1">
                <span className={`material-symbols-outlined text-sm ${s.color}`} style={{ fontVariationSettings: "'FILL' 1" }}>{s.icon}</span>
                <p className="text-[10px] text-on-surface-variant font-bold uppercase">{s.label}</p>
              </div>
              <p className={`font-extrabold text-lg ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Critical shortages banner */}
      {adminData.analytics.criticalShortages.length > 0 && (
        <div className="flex items-center gap-3 bg-error/5 border border-error/20 rounded-xl px-5 py-3.5 animate-pulse-urgent">
          <span className="material-symbols-outlined text-error" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
          <p className="text-sm text-error font-semibold">
            Regional shortage alert: <strong>{adminData.analytics.criticalShortages.join(", ")}</strong> blood types are critically low across Central Texas
          </p>
          <button className="ml-auto text-xs text-error font-bold border border-error/30 px-3 py-1 rounded-full hover:bg-error/10 transition-colors flex-shrink-0">
            Send Broadcast
          </button>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-container-high rounded-xl p-1">
        {[
          {id:"overview",  icon:"bar_chart",    label:"Analytics"},
          {id:"approvals", icon:"approval",     label:`Approvals (${approvals.length})`},
          {id:"flags",     icon:"flag",         label:`Moderation (${flags.length})`},
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-bold transition-all ${
              activeTab === tab.id ? "bg-white text-on-surface shadow-sm" : "text-on-surface-variant hover:text-on-surface"
            }`}>
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: activeTab === tab.id ? "'FILL' 1" : "'FILL' 0" }}>{tab.icon}</span>
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab: Analytics */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
          {/* Monthly donations */}
          <div className="bg-white rounded-2xl p-6 border border-outline-variant/20 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-on-surface">Monthly Donations (2026)</h3>
              <span className="text-xs text-secondary font-bold">+12% YoY</span>
            </div>
            <BarChart data={adminData.analytics.monthlyDonations} labels={monthLabels} color="#b7131a" />
          </div>

          {/* Blood type breakdown */}
          <div className="bg-white rounded-2xl p-6 border border-outline-variant/20 shadow-sm">
            <h3 className="font-bold text-on-surface mb-4">Blood Type Distribution</h3>
            <DonutChart segments={btSegments} total={btSegments.reduce((a,[,v]) => a+v, 0) + "%"} />
          </div>

          {/* Shortage forecast */}
          <div className="bg-gradient-to-br from-primary/5 to-error/5 rounded-2xl p-6 border border-primary/10 shadow-sm md:col-span-2">
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
              </div>
              <div>
                <h3 className="font-bold text-on-surface">AI Shortage Forecast</h3>
                <p className="text-xs text-on-surface-variant">Based on seasonal trends and upcoming events</p>
              </div>
              <span className="ml-auto text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold">PREDICTIVE</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { period: "This Weekend (Jul 26-27)", risk: "HIGH",   types: ["O-", "B-"], reason: "Holiday weekend — historically 28% lower donations" },
                { period: "Aug 1-7 (Summer Peak)",   risk: "MEDIUM", types: ["A+", "AB-"], reason: "Summer travel period reduces local donor availability" },
                { period: "Aug 8-15",                risk: "LOW",    types: ["All Types"], reason: "University drive returns campus donors to region" },
              ].map(f => (
                <div key={f.period} className={`rounded-xl p-4 border ${
                  f.risk === "HIGH"   ? "bg-error/5 border-error/20"
                  : f.risk === "MEDIUM" ? "bg-amber-50 border-amber-200"
                  : "bg-secondary/5 border-secondary/20"
                }`}>
                  <p className={`text-[10px] font-extrabold uppercase mb-1 ${
                    f.risk === "HIGH" ? "text-error" : f.risk === "MEDIUM" ? "text-amber-600" : "text-secondary"
                  }`}>{f.risk} RISK</p>
                  <p className="font-bold text-sm text-on-surface mb-1">{f.period}</p>
                  <p className="text-[10px] text-on-surface-variant mb-2">{f.reason}</p>
                  <div className="flex flex-wrap gap-1">
                    {f.types.map(t => (
                      <span key={t} className="text-[10px] bg-white/70 text-on-surface px-1.5 py-0.5 rounded font-bold">{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab: Approvals */}
      {activeTab === "approvals" && (
        <section className="bg-white rounded-2xl border border-outline-variant/20 shadow-sm overflow-hidden animate-fadeIn">
          <div className="px-6 py-4 border-b border-outline-variant/10">
            <h2 className="font-headline-md text-headline-md text-on-surface">Hospital Verification Queue</h2>
            <p className="text-xs text-on-surface-variant mt-0.5">Review license documents and approve institutions</p>
          </div>
          {approvals.length === 0 ? (
            <div className="py-12 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl mb-2 block opacity-30">check_circle</span>
              <p className="text-sm">All applications reviewed. Queue is empty!</p>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant/10">
              {approvals.map((appr, idx) => (
                <div key={appr.id} className="p-5 hover:bg-surface-container-low transition-colors animate-fadeIn" style={{animationDelay:`${idx*60}ms`}}>
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-11 h-11 rounded-xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
                      </div>
                      <div>
                        <p className="font-bold text-on-surface">{appr.hospitalName}</p>
                        <p className="text-xs text-on-surface-variant">License: {appr.licenseId}</p>
                        <p className="text-xs text-on-surface-variant">{appr.contact} · Submitted {appr.submittedAt}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => handleReject(appr.id)}
                        className="px-4 py-2 text-sm font-bold text-error border border-error/30 rounded-lg hover:bg-error/5 transition-colors">
                        Reject
                      </button>
                      <button onClick={() => handleApprove(appr.id)}
                        className="px-4 py-2 text-sm font-bold bg-secondary text-white rounded-lg hover:scale-105 active:scale-95 transition-all shadow-sm">
                        Approve
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab: Moderation */}
      {activeTab === "flags" && (
        <section className="bg-white rounded-2xl border border-outline-variant/20 shadow-sm overflow-hidden animate-fadeIn">
          <div className="px-6 py-4 border-b border-outline-variant/10">
            <h2 className="font-headline-md text-headline-md text-on-surface">Moderation Log</h2>
            <p className="text-xs text-on-surface-variant mt-0.5">Flagged items requiring review or action</p>
          </div>
          {flags.length === 0 ? (
            <div className="py-12 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl mb-2 block opacity-30">shield</span>
              <p className="text-sm">No flagged items. Platform looks clean!</p>
            </div>
          ) : (
            <div className="divide-y divide-outline-variant/10">
              {flags.map((flag, idx) => {
                const sty = SEVERITY_STYLES[flag.severity] || SEVERITY_STYLES.low;
                return (
                  <div key={flag.id} className="p-5 hover:bg-surface-container-low transition-colors animate-fadeIn" style={{animationDelay:`${idx*60}ms`}}>
                    <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${sty.bg}`}>
                        <span className={`material-symbols-outlined ${sty.text}`} style={{ fontVariationSettings: "'FILL' 1" }}>flag</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${sty.bg} ${sty.text} ${sty.border}`}>
                            {flag.severity}
                          </span>
                          <p className="font-bold text-sm text-on-surface">{flag.type}</p>
                        </div>
                        <p className="text-sm text-on-surface-variant">{flag.description}</p>
                        <p className="text-xs text-on-surface-variant/60 mt-1">{flag.reportedAt}</p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <button onClick={() => handleDismissFlag(flag.id)}
                          className="px-3 py-1.5 text-xs font-bold text-on-surface-variant border border-outline-variant/30 rounded-lg hover:bg-surface-container-high transition-colors">
                          Dismiss
                        </button>
                        <button className={`px-3 py-1.5 text-xs font-bold text-white rounded-lg hover:scale-105 transition-all ${sty.text.replace("text-","bg-")}`}
                          style={{ background: flag.severity === "high" ? "#b7131a" : flag.severity === "medium" ? "#d97706" : "#006a62" }}>
                          Investigate
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
