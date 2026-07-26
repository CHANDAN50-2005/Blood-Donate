import React, { useState } from "react";
import BloodInventoryGauge from "../components/BloodInventoryGauge";
import LifecycleTracker from "../components/LifecycleTracker";

const URGENCY_STYLES = {
  critical: { badge: "bg-error/10 text-error border-error/20",    label: "CRITICAL" },
  high:     { badge: "bg-primary/10 text-primary border-primary/20", label: "HIGH"     },
  regular:  { badge: "bg-secondary/10 text-secondary border-secondary/20", label: "REGULAR" }
};

const LIFECYCLE_LABELS = {
  posted:   { label: "Request Posted",    color: "text-on-surface-variant" },
  matched:  { label: "Donor Matched",     color: "text-primary"            },
  en_route: { label: "En Route",          color: "text-amber-600"          },
  arrived:  { label: "Arrived",           color: "text-secondary"          },
  complete: { label: "Complete",          color: "text-secondary"          },
};

export default function HospitalConsole({ hospital, onUpdateHospital }) {
  const [activeTab,      setActiveTab]      = useState("inventory");
  const [showNewReqForm, setShowNewReqForm] = useState(false);
  const [newReq, setNewReq]               = useState({
    bloodType: "", component: "Whole Blood", units: 1, urgency: "regular", caseId: ""
  });

  const inventoryEntries = Object.entries(hospital.inventory);

  const handleBroadcast = (e) => {
    e.preventDefault();
    if (!newReq.bloodType) return;
    const req = {
      id: `hreq-${Date.now()}`,
      bloodType:    newReq.bloodType,
      component:    newReq.component,
      units:        Number(newReq.units),
      urgency:      newReq.urgency,
      caseId:       newReq.caseId || `CMC-${Math.floor(Math.random() * 9000 + 1000)}`,
      lifecycle:    "posted",
      matchedCount: 0,
      postedAt:     "just now"
    };
    const updated = { ...hospital, activeRequests: [req, ...hospital.activeRequests] };
    onUpdateHospital(updated);
    setShowNewReqForm(false);
    setNewReq({ bloodType: "", component: "Whole Blood", units: 1, urgency: "regular", caseId: "" });
  };

  const criticalTypes = inventoryEntries
    .filter(([, v]) => v.units / v.capacity < 0.4)
    .map(([k]) => k);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Hero Header */}
      <section className="relative bg-gradient-to-br from-secondary/5 via-surface-container-lowest to-secondary/5 rounded-2xl p-6 border border-secondary/20 overflow-hidden">
        <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none">
          <span className="material-symbols-outlined text-[240px] text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-secondary text-white flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
              </div>
              <div>
                <h1 className="font-headline-md text-headline-md text-on-surface">{hospital.name}</h1>
                <p className="text-xs text-on-surface-variant">License: {hospital.licenseId}</p>
              </div>
              {hospital.verified && (
                <span className="flex items-center gap-1 bg-secondary/10 text-secondary text-[10px] font-bold px-2 py-0.5 rounded-full border border-secondary/20">
                  <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm text-on-surface-variant">{hospital.address}</p>
          </div>
          <button
            onClick={() => setShowNewReqForm(!showNewReqForm)}
            className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-container text-white px-5 py-3 rounded-full font-bold text-sm shadow-lg shadow-primary/20 hover:scale-105 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-sm">campaign</span>
            Broadcast Request
          </button>
        </div>

        {/* Critical shortage warning */}
        {criticalTypes.length > 0 && (
          <div className="relative z-10 mt-4 flex items-center gap-3 bg-error/5 border border-error/20 rounded-xl px-4 py-3">
            <span className="material-symbols-outlined text-error animate-pulse-urgent" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
            <p className="text-sm text-error font-semibold">
              Critical shortage: {criticalTypes.join(", ")} — Immediate broadcast recommended
            </p>
          </div>
        )}
      </section>

      {/* Broadcast Request Form */}
      {showNewReqForm && (
        <section className="bg-white rounded-2xl p-6 border-2 border-primary/20 shadow-lg animate-slideInDown">
          <h2 className="font-headline-md text-headline-md text-on-surface mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>campaign</span>
            New Emergency Request
          </h2>
          <form onSubmit={handleBroadcast} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Blood Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase">Blood Type Required</label>
              <div className="grid grid-cols-4 gap-2">
                {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(t => (
                  <button key={t} type="button" onClick={() => setNewReq({...newReq, bloodType: t})}
                    className={`py-2 text-xs font-bold rounded-lg border text-center transition-all ${
                      newReq.bloodType === t ? "bg-primary border-primary text-white" : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                    }`}>{t}</button>
                ))}
              </div>
            </div>

            {/* Component */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase">Blood Component</label>
              <div className="grid grid-cols-2 gap-2">
                {["Whole Blood","Platelets","Plasma","Power Red"].map(c => (
                  <button key={c} type="button" onClick={() => setNewReq({...newReq, component: c})}
                    className={`py-2 text-xs font-semibold rounded-lg border text-center transition-all ${
                      newReq.component === c ? "bg-secondary border-secondary text-white" : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                    }`}>{c}</button>
                ))}
              </div>
            </div>

            {/* Units */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase">Units Required (1–10)</label>
              <input type="number" min="1" max="10" value={newReq.units}
                onChange={e => setNewReq({...newReq, units: e.target.value})}
                className="w-full bg-surface-container-low border-2 border-outline-variant rounded-lg p-3 text-sm outline-none focus:border-primary" />
            </div>

            {/* Urgency */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase">Urgency Level</label>
              <div className="grid grid-cols-3 gap-2">
                {[{id:"regular",l:"Regular"},{id:"high",l:"High"},{id:"critical",l:"Critical"}].map(u => (
                  <button key={u.id} type="button" onClick={() => setNewReq({...newReq, urgency: u.id})}
                    className={`py-2 text-xs font-bold rounded-lg border transition-all ${
                      newReq.urgency === u.id
                        ? u.id === "critical" ? "bg-error border-error text-white"
                          : u.id === "high" ? "bg-primary border-primary text-white"
                          : "bg-secondary border-secondary text-white"
                        : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                    }`}>{u.l}</button>
                ))}
              </div>
            </div>

            {/* Case ID */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-on-surface-variant uppercase">Patient Case ID (optional)</label>
              <input type="text" value={newReq.caseId} onChange={e => setNewReq({...newReq, caseId: e.target.value})}
                placeholder="Auto-generated if blank"
                className="w-full bg-surface-container-low border-2 border-outline-variant rounded-lg p-3 text-sm outline-none focus:border-primary" />
            </div>

            <div className="flex items-end gap-3">
              <button type="submit"
                className="flex-1 py-3 bg-gradient-to-r from-primary to-primary-container text-white font-bold rounded-lg shadow-lg hover:scale-[1.02] transition-transform flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-sm">send</span>
                Broadcast Now
              </button>
              <button type="button" onClick={() => setShowNewReqForm(false)}
                className="px-4 py-3 bg-surface-container-high text-on-surface rounded-lg border border-outline-variant/30 hover:bg-surface-container-highest transition-colors">
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Tabs */}
      <div className="flex gap-1 bg-surface-container-high rounded-xl p-1">
        {[
          {id:"inventory", icon:"water_drop",    label:"Blood Inventory"},
          {id:"requests",  icon:"campaign",       label:`Active Requests (${hospital.activeRequests.length})`},
          {id:"staff",     icon:"badge",          label:"Staff"}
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

      {/* Tab: Inventory */}
      {activeTab === "inventory" && (
        <section className="bg-white rounded-2xl p-6 border border-outline-variant/20 shadow-sm animate-fadeIn">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-headline-md text-headline-md text-on-surface">Live Blood Inventory</h2>
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-xs text-on-surface-variant font-semibold">Live</span>
            </div>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
            {inventoryEntries.map(([bt, data]) => (
              <BloodInventoryGauge key={bt} bloodType={bt} units={data.units} capacity={data.capacity} />
            ))}
          </div>
          {/* Legend */}
          <div className="mt-6 flex flex-wrap gap-4 pt-4 border-t border-outline-variant/10">
            {[{c:"#006a62", l:"Good (≥70%)"},{c:"#d97706", l:"Low (40–70%)"},{c:"#b7131a", l:"Critical (<40%)"}].map(({c,l}) => (
              <div key={l} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{background:c}} />
                <span className="text-xs text-on-surface-variant">{l}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tab: Active Requests */}
      {activeTab === "requests" && (
        <section className="bg-white rounded-2xl border border-outline-variant/20 shadow-sm overflow-hidden animate-fadeIn">
          <div className="px-6 py-4 border-b border-outline-variant/10 flex items-center justify-between">
            <h2 className="font-headline-md text-headline-md text-on-surface">Active Requests</h2>
            <span className="text-xs text-on-surface-variant">{hospital.activeRequests.length} open</span>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {hospital.activeRequests.length === 0 ? (
              <div className="py-12 text-center text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 block opacity-30">check_circle</span>
                <p className="text-sm">No active requests. Blood supply is well stocked!</p>
              </div>
            ) : (
              hospital.activeRequests.map((req, idx) => {
                const urg   = URGENCY_STYLES[req.urgency] || URGENCY_STYLES.regular;
                const lc    = LIFECYCLE_LABELS[req.lifecycle] || LIFECYCLE_LABELS.posted;
                return (
                  <div key={req.id} className="p-5 hover:bg-surface-container-low transition-colors animate-fadeIn" style={{animationDelay:`${idx*60}ms`}}>
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      {/* Blood type badge */}
                      <div className="flex items-center gap-4 min-w-[180px]">
                        <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center font-extrabold text-primary text-lg">
                          {req.bloodType}
                        </div>
                        <div>
                          <p className="font-bold text-on-surface text-sm">{req.component}</p>
                          <p className="text-xs text-on-surface-variant">{req.units} unit{req.units !== 1 ? "s" : ""} · {req.postedAt}</p>
                        </div>
                      </div>
                      {/* Badges */}
                      <div className="flex flex-wrap gap-2">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${urg.badge}`}>{urg.label}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-surface-container-high text-on-surface-variant border border-outline-variant/20">
                          Case: {req.caseId}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${lc.color}`}>
                          {lc.label}
                        </span>
                        {req.matchedCount > 0 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-secondary/10 text-secondary">
                            {req.matchedCount} donor{req.matchedCount !== 1 ? "s" : ""} matched
                          </span>
                        )}
                      </div>
                      {/* Lifecycle tracker */}
                      <div className="flex-1 min-w-[200px]">
                        <LifecycleTracker currentState={req.lifecycle} compact />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* Tab: Staff */}
      {activeTab === "staff" && (
        <section className="bg-white rounded-2xl border border-outline-variant/20 shadow-sm overflow-hidden animate-fadeIn">
          <div className="px-6 py-4 border-b border-outline-variant/10 flex items-center justify-between">
            <h2 className="font-headline-md text-headline-md text-on-surface">Staff Management</h2>
            <span className="text-xs text-on-surface-variant">{hospital.staff.length} members</span>
          </div>
          <div className="divide-y divide-outline-variant/10">
            {hospital.staff.map((member, idx) => (
              <div key={member.id} className="flex items-center gap-4 px-6 py-4 hover:bg-surface-container-low transition-colors animate-fadeIn" style={{animationDelay:`${idx*60}ms`}}>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-secondary to-secondary/60 text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {member.name.split(" ").map(n => n[0]).join("").slice(0,2)}
                </div>
                <div className="flex-1">
                  <p className="font-bold text-sm text-on-surface">{member.name}</p>
                  <p className="text-xs text-on-surface-variant">{member.role}</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                  member.status === "active" ? "bg-secondary/10 text-secondary" : "bg-amber-100 text-amber-700"
                }`}>
                  {member.status === "active" ? "Active" : "On Leave"}
                </span>
                <button className="w-8 h-8 rounded-full bg-surface-container-high flex items-center justify-center text-on-surface-variant hover:bg-surface-container-highest transition-colors">
                  <span className="material-symbols-outlined text-sm">more_vert</span>
                </button>
              </div>
            ))}
          </div>
          <div className="px-6 py-4 border-t border-outline-variant/10">
            <button className="flex items-center gap-2 text-secondary font-bold text-sm hover:underline">
              <span className="material-symbols-outlined text-sm">person_add</span>
              Invite Staff Member
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
