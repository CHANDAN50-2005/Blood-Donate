import React, { useState, useEffect } from "react";
import { api } from "../api";
import { socketService } from "../services/socket";
import LiveTicker from "../components/LiveTicker";

export default function HospitalConsole({ user, onOpenChat }) {
  const [hospital, setHospital] = useState(null);
  const [requests, setRequests] = useState([]);
  const [shortages, setShortages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Default inventory fallback if none loaded
  const [inventory, setInventory] = useState({
    "O-":  { units: 8,  capacity: 50 },
    "O+":  { units: 42, capacity: 100 },
    "A+":  { units: 35, capacity: 80 },
    "A-":  { units: 12, capacity: 40 },
    "B+":  { units: 20, capacity: 50 },
    "B-":  { units: 4,  capacity: 30 },
    "AB+": { units: 15, capacity: 30 },
    "AB-": { units: 3,  capacity: 20 }
  });

  useEffect(() => {
    fetchHospitalData();

    socketService.on("hospital_updated", (updatedHosp) => {
      setHospital(updatedHosp);
      if (updatedHosp.inventory) setInventory(updatedHosp.inventory);
    });
    socketService.on("new_emergency_alert", (newReq) => {
      setRequests((prev) => [newReq, ...prev]);
    });
    socketService.on("request_accepted", (updatedReq) => {
      setRequests((prev) => prev.map((r) => (r._id === updatedReq._id ? updatedReq : r)));
    });
    socketService.on("donor_arrived", ({ requestId, donorName }) => {
      setRequests((prev) => prev.map((r) => (r._id === requestId ? { ...r, lifecycle: "arrived" } : r)));
    });

    return () => {
      socketService.off("hospital_updated");
      socketService.off("new_emergency_alert");
      socketService.off("request_accepted");
      socketService.off("donor_arrived");
    };
  }, []);

  const fetchHospitalData = async () => {
    setLoading(true);
    try {
      const [hospRes, reqsRes, shortRes] = await Promise.all([
        api.getHospital(),
        api.getRequests(),
        api.predictShortages().catch(() => ({ shortageAlerts: [] }))
      ]);

      if (hospRes && hospRes.name) {
        setHospital(hospRes);
        if (hospRes.inventory) setInventory(hospRes.inventory);
      }
      setRequests(reqsRes.filter(r => r.lifecycle !== "closed"));
      setShortages(shortRes.shortageAlerts || []);
    } catch (err) {
      console.error("Failed to load hospital console:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUnit = async (type, delta) => {
    const current = inventory[type]?.units || 0;
    const nextVal = Math.max(0, current + delta);
    const updatedInv = {
      ...inventory,
      [type]: { ...inventory[type], units: nextVal }
    };
    setInventory(updatedInv);
    
    setSaving(true);
    try {
      await api.updateHospital({ inventory: updatedInv });
      const shortRes = await api.predictShortages().catch(() => ({ shortageAlerts: [] }));
      setShortages(shortRes.shortageAlerts || []);
    } catch (err) {
      console.error("Inventory update error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmTransfusion = async (reqDoc) => {
    if (!window.confirm(`Confirm transfusion completion for ${reqDoc.patientName}? This will deduct ${reqDoc.units || 2} units of ${reqDoc.bloodType} from inventory and reward the donor.`)) return;

    try {
      // Deduct from stock
      const type = reqDoc.bloodType || "O+";
      const current = inventory[type]?.units || 10;
      const nextVal = Math.max(0, current - (reqDoc.units || 2));
      const updatedInv = { ...inventory, [type]: { ...inventory[type], units: nextVal } };
      setInventory(updatedInv);
      await api.updateHospital({ inventory: updatedInv });

      // Complete donation via API
      const res = await api.completeDonation(reqDoc._id, {
        unitsDonated: reqDoc.units || 2,
        verifiedBy: user?.name || "Marcus Johnson (Hospital Blood Bank)"
      });

      setRequests((prev) => prev.map((r) => (r._id === reqDoc._id ? res.request : r)));
      alert("Transfusion logged and inventory automatically updated! Hero awarded +250 points.");
    } catch (err) {
      alert("Error confirming transfusion: " + err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Live Network Telemetry Ticker */}
      <LiveTicker region={`Blood Bank Command · ${hospital?.name || "City Medical Center"}`} />

      {/* Banner */}
      <div className="bg-gradient-to-r from-secondary via-teal-700 to-secondary-container rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm">local_hospital</span>
            <span>Hospital Blood Bank Telemetry · ID: {user?.institutionId || "CMC-001"}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            {hospital?.name || "City Medical Center"} Console
          </h1>
          <p className="text-teal-100 text-sm sm:text-base font-medium">
            Monitor real-time inventory across 8 blood groups, receive predictive AI depletion alerts, and check in arriving donors.
          </p>
        </div>
        <div className="flex items-center gap-3 z-10 shrink-0">
          <button onClick={fetchHospitalData} className="px-4 py-3 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-2xl font-bold text-xs flex items-center gap-2 border border-white/20 transition-all">
            <span className={`material-symbols-outlined text-base ${loading ? "animate-spin" : ""}`}>refresh</span>
            <span>Sync Telemetry</span>
          </button>
        </div>
      </div>

      {/* AI Shortage Alert Banner */}
      {shortages.length > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-rose-700 rounded-3xl p-6 text-white shadow-xl space-y-4 animate-shake">
          <div className="flex items-center justify-between border-b border-white/20 pb-3">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-3xl animate-spin-slow" style={{ fontVariationSettings: "'FILL' 1" }}>
                auto_awesome
              </span>
              <div>
                <h3 className="text-lg font-black tracking-tight">AI Predictive Inventory Depletion Warning</h3>
                <p className="text-xs text-red-100">Algorithmic consumption model anticipates critical shortages over the next 72 hours</p>
              </div>
            </div>
            <span className="text-xs font-mono font-extrabold px-3 py-1 rounded-full bg-white/20 uppercase">
              {shortages.length} Alert(s)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {shortages.map((alert, idx) => (
              <div key={idx} className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white text-red-700 font-black text-lg flex items-center justify-center shadow-md shrink-0">
                    {alert.bloodType}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-extrabold px-2 py-0.5 rounded bg-black/20">
                      {alert.currentUnits} / {alert.capacity} Units Left
                    </span>
                    <p className="text-xs mt-1 font-medium leading-tight">{alert.recommendation}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-bold uppercase text-red-200 block">Stockout in</span>
                  <span className="text-lg font-black font-mono">~{alert.projectedDaysRemaining} Days</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Real-Time Stock Gauge (8 Blood Groups) */}
      <div className="bg-white dark:bg-surface-dim rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/40 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black text-on-surface flex items-center gap-2">
              <span>Real-Time Inventory Gauge</span>
              {saving && <span className="text-xs text-secondary font-bold animate-pulse">(Saving updates to cloud...)</span>}
            </h2>
            <p className="text-xs text-on-surface-variant">Click + or - to instantly update hospital blood bank stock levels</p>
          </div>
          <span className="text-xs font-mono font-bold text-on-surface-variant px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant/30">
            Total Capacity: 420 Units
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {["O-", "O+", "A+", "A-", "B+", "B-", "AB+", "AB-"].map((type) => {
            const info = inventory[type] || { units: 10, capacity: 50 };
            const ratio = info.units / (info.capacity || 1);
            const isCritical = ratio < 0.25 || info.units <= 5;
            const isLow = ratio < 0.5 && !isCritical;

            return (
              <div
                key={type}
                className={`p-5 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-xl flex flex-col justify-between space-y-4 group ${
                  isCritical
                    ? "bg-red-50/80 dark:bg-red-950/30 border-red-300 text-red-950 dark:text-red-200 hover:shadow-red-500/10"
                    : isLow
                    ? "bg-amber-50/80 dark:bg-amber-950/30 border-amber-300 text-amber-950 dark:text-amber-200 hover:shadow-amber-500/10"
                    : "bg-white/80 dark:bg-surface-container-low/80 backdrop-blur-md border-outline-variant/30 text-on-surface hover:shadow-primary/5"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg border shadow-sm ${
                    isCritical ? "bg-red-600 text-white border-red-700 animate-pulse" : isLow ? "bg-amber-500 text-white border-amber-600" : "bg-primary/10 text-primary border-primary/20"
                  }`}>
                    {type}
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] uppercase font-extrabold px-2 py-0.5 rounded ${
                      isCritical ? "bg-red-200 text-red-900" : isLow ? "bg-amber-200 text-amber-900" : "bg-emerald-500/10 text-emerald-600"
                    }`}>
                      {isCritical ? "CRITICAL" : isLow ? "LOW STOCK" : "STABLE"}
                    </span>
                    <p className="text-[10px] text-on-surface-variant font-mono mt-1">Cap: {info.capacity || 50}</p>
                  </div>
                </div>

                <div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black font-mono">{info.units}</span>
                    <span className="text-xs text-on-surface-variant font-bold">Units</span>
                  </div>
                  <div className="w-full bg-black/10 dark:bg-white/10 h-2 rounded-full overflow-hidden mt-1.5">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isCritical ? "bg-red-600" : isLow ? "bg-amber-500" : "bg-secondary"
                      }`}
                      style={{ width: `${Math.min(100, Math.round(ratio * 100))}%` }}
                    />
                  </div>
                </div>

                {/* +/- Unit Adjusters */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => handleUpdateUnit(type, -1)}
                    disabled={info.units <= 0}
                    className="py-1.5 rounded-xl bg-white dark:bg-surface border border-outline-variant/40 text-xs font-black hover:bg-red-50 hover:text-red-600 active:scale-95 disabled:opacity-50 transition-all shadow-2xs"
                  >
                    -1
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateUnit(type, +1)}
                    className="py-1.5 rounded-xl bg-white dark:bg-surface border border-outline-variant/40 text-xs font-black hover:bg-emerald-50 hover:text-emerald-600 active:scale-95 transition-all shadow-2xs"
                  >
                    +1
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Donor ER Arrivals Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-on-surface flex items-center gap-2">
              <span>Active Donor ER Arrivals & Transfusions</span>
              <span className="px-2.5 py-0.5 rounded-full bg-secondary/10 text-secondary text-xs font-extrabold border border-secondary/20">
                {requests.length} Active Cases
              </span>
            </h2>
            <p className="text-xs text-on-surface-variant">Check in arriving donors and verify transfusion completion</p>
          </div>
          <button onClick={fetchHospitalData} className="p-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-secondary">
            <span className={`material-symbols-outlined ${loading ? "animate-spin" : ""}`}>refresh</span>
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center text-on-surface-variant">
            <span className="w-10 h-10 border-4 border-secondary border-t-transparent rounded-full animate-spin mx-auto block mb-4" />
            <p className="font-bold text-sm">Loading ER check-in queue...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center bg-surface-container-lowest rounded-3xl border border-outline-variant/40 space-y-2">
            <span className="material-symbols-outlined text-4xl text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>domain</span>
            <h3 className="text-base font-black text-on-surface">No Pending ER Arrivals</h3>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">All responding donors have completed their check-in and transfusion procedures.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-surface-dim rounded-3xl border border-outline-variant/40 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant/30 text-[11px] font-black uppercase text-on-surface-variant tracking-wider">
                    <th className="p-4">Patient / Ward</th>
                    <th className="p-4">Group</th>
                    <th className="p-4">Responding Hero</th>
                    <th className="p-4">Live Status</th>
                    <th className="p-4">ETA</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 text-xs font-medium">
                  {requests.map((req) => {
                    const isEnRoute = req.lifecycle === "en_route";
                    const isArrived = req.lifecycle === "arrived";
                    const isCompleted = req.lifecycle === "completed";
                    const eta = req.liveRoute?.etaMinutes ?? 12;

                    return (
                      <tr key={req._id || req.id} className="hover:bg-surface-container-lowest/50 transition-colors">
                        <td className="p-4">
                          <p className="font-extrabold text-on-surface text-sm">{req.patientName}</p>
                          <p className="text-[11px] text-on-surface-variant font-mono">Case #{req.patientCaseId || "ER-102"} · {req.units || 2} Units</p>
                        </td>
                        <td className="p-4">
                          <span className="w-8 h-8 rounded-lg bg-red-600 text-white font-black text-xs inline-flex items-center justify-center shadow-xs">
                            {req.bloodType}
                          </span>
                        </td>
                        <td className="p-4">
                          <p className="font-bold text-primary">{req.acceptedDonorName || "Waiting for Match"}</p>
                          <p className="text-[11px] text-on-surface-variant font-mono">{req.acceptedDonorPhone || "+1 (555) 019-9988"}</p>
                        </td>
                        <td className="p-4">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase inline-flex items-center gap-1 ${
                            isCompleted
                              ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
                              : isArrived
                              ? "bg-emerald-500/20 text-emerald-700 border border-emerald-500/30 animate-bounce"
                              : isEnRoute
                              ? "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                              : "bg-primary/10 text-primary border border-primary/20"
                          }`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-current" />
                            <span>{req.lifecycle?.toUpperCase()}</span>
                          </span>
                        </td>
                        <td className="p-4 font-mono font-bold">
                          {isCompleted ? "DONE" : isArrived ? "ARRIVED" : isEnRoute ? `${eta} MINS` : "SEARCHING"}
                        </td>
                        <td className="p-4 text-right space-x-2">
                          <button
                            onClick={() => onOpenChat && onOpenChat(req)}
                            className="px-3 py-1.5 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface hover:border-secondary font-bold text-xs inline-flex items-center gap-1"
                          >
                            <span className="material-symbols-outlined text-sm">forum</span>
                            <span>Chat</span>
                          </button>

                          {!isCompleted && (
                            <button
                              onClick={() => handleConfirmTransfusion(req)}
                              className={`px-4 py-1.5 rounded-xl font-bold text-xs shadow-md transition-all inline-flex items-center gap-1 ${
                                isArrived
                                  ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-500/30"
                                  : "bg-secondary text-white hover:bg-secondary/90 shadow-secondary/20"
                              }`}
                            >
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                              <span>{isArrived ? "Confirm Check-In & Transfuse 💉" : "Certify Transfusion"}</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
