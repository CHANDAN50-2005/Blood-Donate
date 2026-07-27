import React, { useState, useEffect } from "react";
import { api } from "../api";
import { socketService } from "../services/socket";
import LiveTicker from "../components/LiveTicker";

export default function RequesterDashboard({ user, onRequestCreated, onOpenChat }) {
  const [activeRequests, setActiveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    patientName: "",
    hospital: "City Medical Center",
    bloodType: "O-",
    units: 2,
    priority: "critical",
    description: "",
    component: "Whole Blood",
    patientCaseId: "ER-" + Math.floor(1000 + Math.random() * 9000)
  });

  // Duplicate warning state
  const [duplicateWarning, setDuplicateWarning] = useState(null);

  useEffect(() => {
    fetchMyRequests();

    // Listen for real-time socket events
    socketService.on("request_accepted", (updatedReq) => {
      setActiveRequests((prev) =>
        prev.map((r) => (r._id === updatedReq._id ? updatedReq : r))
      );
    });

    socketService.on("location_update", ({ requestId, currentLat, currentLng, etaMinutes }) => {
      setActiveRequests((prev) =>
        prev.map((r) => {
          if (r._id === requestId) {
            return {
              ...r,
              liveRoute: {
                ...(r.liveRoute || {}),
                currentLat,
                currentLng,
                etaMinutes,
                isTracking: etaMinutes > 0
              }
            };
          }
          return r;
        })
      );
    });

    socketService.on("donor_arrived", ({ requestId, donorName }) => {
      setActiveRequests((prev) =>
        prev.map((r) => {
          if (r._id === requestId) {
            return { ...r, lifecycle: "arrived", liveRoute: { ...(r.liveRoute || {}), etaMinutes: 0 } };
          }
          return r;
        })
      );
    });

    return () => {
      socketService.off("request_accepted");
      socketService.off("location_update");
      socketService.off("donor_arrived");
    };
  }, []);

  const fetchMyRequests = async () => {
    setLoading(true);
    try {
      const res = await api.getRequests();
      // Filter for active cases or show top 5 recent
      setActiveRequests(res.filter(r => r.lifecycle !== "closed").slice(0, 5));
    } catch (err) {
      console.error("Failed to load requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckDuplicate = async () => {
    try {
      const check = await api.checkDuplicate(formData);
      if (check.isDuplicate) {
        setDuplicateWarning(check);
      } else {
        setDuplicateWarning(null);
      }
    } catch (err) {
      console.error("Duplicate check error:", err);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await api.createRequest({
        ...formData,
        requesterId: user?._id,
        distance: "0.8 miles away",
        postedAt: "just now"
      });

      // Broadcast immediately via WebSocket to all online donors!
      socketService.broadcastRequest(created);
      socketService.joinRequestRoom(created._id);

      setActiveRequests((prev) => [created, ...prev]);
      setIsFormOpen(false);
      setFormData({
        patientName: "",
        hospital: "City Medical Center",
        bloodType: "O-",
        units: 2,
        priority: "critical",
        description: "",
        component: "Whole Blood",
        patientCaseId: "ER-" + Math.floor(1000 + Math.random() * 9000)
      });
      setDuplicateWarning(null);
      if (onRequestCreated) onRequestCreated(created);
    } catch (err) {
      alert("Error broadcasting emergency request: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Live Network Telemetry Ticker */}
      <LiveTicker region="Emergency Broadcast Network · Central Trauma Command" />

      {/* Banner */}
      <div className="bg-gradient-to-r from-red-600 via-rose-700 to-red-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-white animate-ping" />
            <span>Emergency Broadcast Network Active</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            Need Urgent Blood for a Patient or Family Member?
          </h1>
          <p className="text-red-100 text-sm sm:text-base font-medium">
            Broadcast an emergency alert to over 14,000 verified local donors and hospital networks instantly.
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="px-8 py-4 bg-white text-red-700 hover:bg-red-50 font-black rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 text-base whitespace-nowrap z-10 group"
        >
          <span className="material-symbols-outlined text-2xl text-red-600 group-hover:scale-125 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>
            broadcast_on_personal
          </span>
          <span>Broadcast Emergency Now</span>
        </button>
      </div>

      {/* Emergency Request Modal / Form */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-surface-dim rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-outline-variant/40 max-h-[90vh] overflow-y-auto animate-scaleUp">
            
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/20 mb-6">
              <div className="flex items-center gap-2 text-red-600">
                <span className="material-symbols-outlined text-3xl animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
                <h2 className="text-xl font-black text-on-surface">Emergency Blood Broadcast</h2>
              </div>
              <button onClick={() => setIsFormOpen(false)} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* AI Duplicate Warning Box */}
            {duplicateWarning && (
              <div className="mb-6 p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 text-amber-900 dark:text-amber-200 animate-shake">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-2xl text-amber-600 shrink-0 mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>warning</span>
                  <div>
                    <h4 className="font-bold text-sm">AI Duplicate Alert ({Math.round(duplicateWarning.similarityScore * 100)}% Match)</h4>
                    <p className="text-xs mt-1 leading-relaxed">{duplicateWarning.warningMessage}</p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => setDuplicateWarning(null)}
                        className="px-3 py-1 bg-amber-600 text-white rounded-lg text-xs font-bold hover:bg-amber-700"
                      >
                        Proceed Anyway (New Case)
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsFormOpen(false)}
                        className="px-3 py-1 bg-white dark:bg-surface border border-amber-300 rounded-lg text-xs font-bold text-amber-800 dark:text-amber-300"
                      >
                        Cancel & View Existing Case
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmitRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Patient Full Name & Condition *</label>
                <input
                  type="text"
                  required
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  onBlur={handleCheckDuplicate}
                  placeholder="e.g. Lucas Garcia (Pediatric Trauma Surgery)"
                  className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Blood Group Required *</label>
                  <select
                    value={formData.bloodType}
                    onChange={(e) => { setFormData({ ...formData, bloodType: e.target.value }); handleCheckDuplicate(); }}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-red-500 font-bold"
                  >
                    {["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"].map(t => (
                      <option key={t} value={t}>{t} {t === "O-" ? "(Universal)" : ""}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Units Required *</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    required
                    value={formData.units}
                    onChange={(e) => setFormData({ ...formData, units: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-red-500 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Hospital / Medical Center *</label>
                  <select
                    value={formData.hospital}
                    onChange={(e) => { setFormData({ ...formData, hospital: e.target.value }); handleCheckDuplicate(); }}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-red-500"
                  >
                    <option value="City Medical Center">City Medical Center (Central)</option>
                    <option value="St. Mary's General Hospital">St. Mary's General Hospital</option>
                    <option value="Austin Regional Trauma Ward">Austin Regional Trauma Ward</option>
                    <option value="Pediatric Oncology Institute">Pediatric Oncology Institute</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Urgency Level *</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-red-500 font-bold text-red-600"
                  >
                    <option value="critical">🚨 CRITICAL (Immediate Life Risk)</option>
                    <option value="high">⚡ HIGH (Within 2-4 Hours)</option>
                    <option value="regular">🕒 REGULAR (Scheduled Surgery)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Medical Case ID / Ward Number</label>
                <input
                  type="text"
                  value={formData.patientCaseId}
                  onChange={(e) => setFormData({ ...formData, patientCaseId: e.target.value })}
                  placeholder="e.g. ICU-Bed 4, Case #9921"
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-xs text-on-surface outline-none focus:border-red-500 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Clinical Notes / Emergency Description</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide brief details for responding doctors and donors (e.g. pediatric surgery, severe blood loss from trauma)..."
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-xs text-on-surface outline-none focus:border-red-500"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="flex-1 py-3.5 bg-surface-container-low border border-outline-variant text-on-surface font-bold rounded-xl hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-[2] py-3.5 bg-gradient-to-r from-red-600 to-rose-700 text-white font-black rounded-xl shadow-lg shadow-red-500/30 hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
                  <span className="material-symbols-outlined">cell_tower</span>
                  <span>Broadcast Emergency Alert</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Broadcast Cases Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-on-surface flex items-center gap-2">
              <span>My Active Emergency Broadcasts</span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-extrabold border border-primary/20">
                {activeRequests.length} Active Cases
              </span>
            </h2>
            <p className="text-xs text-on-surface-variant">
              Live algorithmic matching, GPS donor route tracking, and direct hospital communications
            </p>
          </div>
          <button
            onClick={fetchMyRequests}
            className="p-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-primary transition-all"
            title="Refresh Live Status"
          >
            <span className={`material-symbols-outlined ${loading ? "animate-spin" : ""}`}>refresh</span>
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center text-on-surface-variant">
            <span className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto block mb-4" />
            <p className="font-bold text-sm">Connecting to local trauma centers and donor radar...</p>
          </div>
        ) : activeRequests.length === 0 ? (
          <div className="p-12 text-center bg-surface-container-lowest rounded-3xl border border-outline-variant/40 space-y-3">
            <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/30 text-red-600 mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>medical_information</span>
            </div>
            <h3 className="text-base font-black text-on-surface">No Active Emergency Requests</h3>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              You have no active emergency blood broadcasts. When you post a request, live AI donor matching and GPS transit tracking will appear here.
            </p>
            <button
              onClick={() => setIsFormOpen(true)}
              className="px-6 py-2.5 bg-red-600 text-white font-bold text-xs rounded-xl shadow-md hover:bg-red-700 transition-all inline-flex items-center gap-2 mt-2"
            >
              <span className="material-symbols-outlined text-sm">add_alert</span>
              <span>Create First Broadcast</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {activeRequests.map((req) => {
              const isEnRoute = req.lifecycle === "en_route";
              const isArrived = req.lifecycle === "arrived";
              const isCompleted = req.lifecycle === "completed";
              const eta = req.liveRoute?.etaMinutes ?? 12;

              return (
                <div
                  key={req._id || req.id}
                  className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-primary/40 relative overflow-hidden group"
                >
                  {/* Status Ribbon */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant/20">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-600 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-red-500/20 shrink-0">
                        {req.bloodType}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-black text-on-surface">{req.patientName}</h3>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/40 text-red-600 border border-red-200">
                            {req.priority || "CRITICAL"}
                          </span>
                          {req.verifiedByDoctor && (
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                              <span>Doctor Verified</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant font-medium mt-1 flex items-center gap-2">
                          <span className="material-symbols-outlined text-sm text-primary">local_hospital</span>
                          <span>{req.hospital} · {req.units || 2} Units Required · Case #{req.patientCaseId || "ER-102"}</span>
                        </p>
                      </div>
                    </div>

                    {/* AI Priority Score & Action */}
                    <div className="flex items-center gap-3">
                      <div className="text-right hidden md:block">
                        <p className="text-[10px] font-bold text-on-surface-variant uppercase">AI Urgency Score</p>
                        <p className="text-lg font-black text-primary font-mono">{req.aiPriorityScore || 95} / 100</p>
                      </div>
                      <button
                        onClick={() => onOpenChat && onOpenChat(req)}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-container text-white text-xs font-bold shadow-md hover:scale-105 active:scale-95 transition-all flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-base">forum</span>
                        <span>Emergency Chat Room</span>
                      </button>
                    </div>
                  </div>

                  {/* Lifecycle Gauge & Live GPS Tracking Box */}
                  <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
                    
                    {/* Lifecycle Progress Bar */}
                    <div className="lg:col-span-2 space-y-3">
                      <div className="flex items-center justify-between text-xs font-extrabold text-on-surface">
                        <span className="flex items-center gap-1.5 text-red-600">
                          <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                          <span>Status: {isCompleted ? "Transfusion Complete 🎉" : isArrived ? "Hero Arrived at Hospital ER 🏥" : isEnRoute ? "Hero En Route (GPS Tracking Live) 🚑" : "Broadcasting & Matching Donors 📡"}</span>
                        </span>
                        <span className="text-on-surface-variant">{req.postedAt || "just now"}</span>
                      </div>

                      <div className="w-full bg-surface-container-low h-3 rounded-full overflow-hidden flex p-0.5 border border-outline-variant/30">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ${
                            isCompleted ? "w-full bg-emerald-500" : isArrived ? "w-[80%] bg-emerald-500" : isEnRoute ? "w-[60%] bg-amber-500 animate-pulse" : "w-[30%] bg-primary animate-pulse"
                          }`}
                        />
                      </div>

                      <div className="grid grid-cols-4 text-[10px] font-bold text-on-surface-variant text-center pt-1">
                        <span className="text-primary">1. Broadcast</span>
                        <span className={isEnRoute || isArrived || isCompleted ? "text-amber-600" : ""}>2. Hero Accepted</span>
                        <span className={isArrived || isCompleted ? "text-emerald-600" : ""}>3. Arrived ER</span>
                        <span className={isCompleted ? "text-emerald-600" : ""}>4. Life Saved</span>
                      </div>
                    </div>

                    {/* Live GPS Tracker Card / ETA */}
                    <div className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                      isEnRoute
                        ? "bg-amber-500/10 border-amber-500/30 text-amber-950 dark:text-amber-200 animate-pulse"
                        : isArrived
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-950 dark:text-emerald-200"
                        : "bg-surface-container-low border-outline-variant/30 text-on-surface-variant"
                    }`}>
                      {isEnRoute ? (
                        <>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-black uppercase tracking-wider flex items-center gap-1.5 text-amber-600">
                              <span className="material-symbols-outlined text-sm animate-spin">navigation</span>
                              <span>Live GPS Tracking</span>
                            </span>
                            <span className="text-xl font-black font-mono text-amber-600">
                              {eta} MINS
                            </span>
                          </div>
                          <div className="mt-2 text-xs font-bold">
                            <p>Responding Hero: {req.acceptedDonorName || "Alex Rivera"}</p>
                            <p className="text-[11px] font-mono text-on-surface-variant mt-0.5">Phone: {req.acceptedDonorPhone || "+1 (555) 019-9988"}</p>
                          </div>
                          <div className="mt-2 text-[10px] text-amber-700 font-mono flex items-center justify-between border-t border-amber-500/20 pt-1.5">
                            <span>Lat: {req.liveRoute?.currentLat || 30.278}</span>
                            <span>Lng: {req.liveRoute?.currentLng || -97.730}</span>
                          </div>
                        </>
                      ) : isArrived ? (
                        <div className="text-center py-2">
                          <span className="material-symbols-outlined text-3xl text-emerald-600 mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>how_to_reg</span>
                          <h4 className="font-black text-sm text-emerald-700 dark:text-emerald-300">Donor Arrived at ER!</h4>
                          <p className="text-xs mt-1 font-medium">{req.acceptedDonorName || "Hero"} is currently checking in with {req.hospital} blood bank staff.</p>
                        </div>
                      ) : isCompleted ? (
                        <div className="text-center py-2">
                          <span className="material-symbols-outlined text-3xl text-emerald-600 mb-1" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
                          <h4 className="font-black text-sm text-emerald-700 dark:text-emerald-300">Transfusion Complete!</h4>
                          <p className="text-xs mt-1 font-medium">Thank you! This broadcast successfully provided {req.units || 2} units of {req.bloodType} and saved lives.</p>
                        </div>
                      ) : (
                        <div className="text-center py-2">
                          <span className="material-symbols-outlined text-3xl text-primary mb-1 animate-bounce" style={{ fontVariationSettings: "'FILL' 1" }}>cell_tower</span>
                          <h4 className="font-black text-sm text-on-surface">Broadcasting Alert</h4>
                          <p className="text-xs mt-1 text-on-surface-variant">Waiting for local donor acceptance. AI match engine is notifying donors within 15 miles.</p>
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              );
            })}
          </div>
        )}

      </div>

    </div>
  );
}
