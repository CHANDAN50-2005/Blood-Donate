import React, { useState, useEffect } from "react";
import { api } from "../api";
import { socketService } from "../services/socket";
import LiveTicker from "../components/LiveTicker";

export default function DoctorDashboard({ user, onOpenChat }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    patientName: "",
    hospital: user?.hospitalAffiliation || "City Medical Center",
    bloodType: "O-",
    units: 3,
    priority: "critical",
    description: "Verified emergency surgical procedure requiring immediate blood transfusion.",
    component: "Whole Blood",
    patientCaseId: "SURG-" + Math.floor(1000 + Math.random() * 9000)
  });

  useEffect(() => {
    fetchRequests();

    socketService.on("new_emergency_alert", (newReq) => {
      setRequests((prev) => [newReq, ...prev]);
    });
    socketService.on("request_updated", (updatedReq) => {
      setRequests((prev) => prev.map((r) => (r._id === updatedReq._id ? updatedReq : r)));
    });
    socketService.on("request_completed", ({ requestId }) => {
      setRequests((prev) => prev.map((r) => (r._id === requestId ? { ...r, lifecycle: "completed" } : r)));
    });

    return () => {
      socketService.off("new_emergency_alert");
      socketService.off("request_updated");
      socketService.off("request_completed");
    };
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await api.getRequests();
      setRequests(res.filter(r => r.lifecycle !== "closed"));
    } catch (err) {
      console.error("Failed to load requests in Doctor Console:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVerifiedRequest = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await api.createRequest({
        ...formData,
        doctorId: user?._id,
        verifiedByDoctor: true,
        aiPriorityScore: 98,
        aiRecommendation: "Verified medical emergency broadcast. Highest regional priority.",
        postedAt: "just now"
      });
      socketService.broadcastRequest(created);
      setRequests((prev) => [created, ...prev]);
      setIsFormOpen(false);
      alert("Verified clinical blood request broadcasted to all local emergency responders!");
    } catch (err) {
      alert("Error creating verified request: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyRequest = async (id) => {
    try {
      const updated = await api.verifyRequestByDoctor(id);
      setRequests((prev) => prev.map((r) => (r._id === id ? updated : r)));
      alert("Request verified clinically! AI Priority Score upgraded to Critical (95+).");
    } catch (err) {
      alert("Verification error: " + err.message);
    }
  };

  const handleSignOffDonation = async (reqDoc) => {
    if (!window.confirm(`Sign off on successful transfusion for patient ${reqDoc.patientName}? This will award +250 points to the donor and archive the medical log.`)) return;
    try {
      const res = await api.completeDonation(reqDoc._id, {
        unitsDonated: reqDoc.units || 1,
        verifiedBy: user?.name || "Dr. Sarah Chen (Attending MD)"
      });
      setRequests((prev) => prev.map((r) => (r._id === reqDoc._id ? res.request : r)));
      alert("Transfusion verified and signed off! Hero rewarded with +250 LifeLink points.");
    } catch (err) {
      alert("Sign-off error: " + err.message);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Live Network Telemetry Ticker */}
      <LiveTicker region={`Verified Clinical Portal · ${user?.hospitalAffiliation || "St. Mary's General Hospital"}`} />

      {/* Banner */}
      <div className="bg-gradient-to-r from-amber-700 via-yellow-800 to-amber-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
            <span>Verified Physician Portal · License: {user?.medicalLicenseNumber || "MD-88291-TX"}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            Clinical Blood Demand & Transfusion Sign-Off
          </h1>
          <p className="text-amber-100 text-sm sm:text-base font-medium">
            Post verified clinical requisitions, monitor ER trauma triage, and certify donor transfusions.
          </p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="px-8 py-4 bg-white text-amber-900 hover:bg-amber-50 font-black rounded-2xl shadow-2xl hover:scale-105 active:scale-95 transition-all flex items-center gap-3 text-base whitespace-nowrap z-10 group"
        >
          <span className="material-symbols-outlined text-2xl text-amber-600 group-hover:rotate-12 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>
            add_circle
          </span>
          <span>Post Verified Clinical Requisition</span>
        </button>
      </div>

      {/* Verified Request Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="bg-white dark:bg-surface-dim rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-outline-variant/40 max-h-[90vh] overflow-y-auto animate-scaleUp">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/20 mb-6">
              <div className="flex items-center gap-2 text-amber-700">
                <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>stethoscope</span>
                <h2 className="text-xl font-black text-on-surface">Verified Clinical Requisition</h2>
              </div>
              <button onClick={() => setIsFormOpen(false)} className="text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateVerifiedRequest} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Patient Name & Clinical Ward *</label>
                <input
                  type="text"
                  required
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  placeholder="e.g. Robert Vance (Oncology Ward 4B)"
                  className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-amber-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Blood Group Required *</label>
                  <select
                    value={formData.bloodType}
                    onChange={(e) => setFormData({ ...formData, bloodType: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-amber-600 font-bold"
                  >
                    {["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"].map(t => (
                      <option key={t} value={t}>{t} {t === "O-" ? "(Universal)" : ""}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Units Needed *</label>
                  <input
                    type="number"
                    min="1"
                    max="15"
                    required
                    value={formData.units}
                    onChange={(e) => setFormData({ ...formData, units: Number(e.target.value) })}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-amber-600 font-bold"
                  >
                  </input>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Hospital / Medical Institution</label>
                  <input
                    type="text"
                    required
                    value={formData.hospital}
                    onChange={(e) => setFormData({ ...formData, hospital: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-amber-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-on-surface mb-1">Surgical Case Number</label>
                  <input
                    type="text"
                    value={formData.patientCaseId}
                    onChange={(e) => setFormData({ ...formData, patientCaseId: e.target.value })}
                    className="w-full px-4 py-3 bg-surface-container-low border border-outline-variant rounded-xl text-sm text-on-surface outline-none focus:border-amber-600 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-on-surface mb-1">Physician Clinical Notes</label>
                <textarea
                  rows="3"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Clinical justification for transfusion (e.g., trauma surgery, severe hemorrhage)..."
                  className="w-full px-4 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-xs text-on-surface outline-none focus:border-amber-600"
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
                  className="flex-[2] py-3.5 bg-gradient-to-r from-amber-700 to-yellow-800 text-white font-black rounded-xl shadow-lg shadow-amber-500/30 hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : null}
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                  <span>Broadcast Verified Requisition</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Active Clinical Cases & Sign-Off Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-on-surface flex items-center gap-2">
              <span>Clinical Transfusion Triage & Sign-Off Queue</span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-extrabold border border-amber-500/20">
                {requests.length} Active Patients
              </span>
            </h2>
            <p className="text-xs text-on-surface-variant">
              Verify unconfirmed family broadcasts or certify completed donor transfusions to award rewards
            </p>
          </div>
          <button onClick={fetchRequests} className="p-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-amber-600">
            <span className={`material-symbols-outlined ${loading ? "animate-spin" : ""}`}>refresh</span>
          </button>
        </div>

        {loading ? (
          <div className="py-16 text-center text-on-surface-variant">
            <span className="w-10 h-10 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto block mb-4" />
            <p className="font-bold text-sm">Synchronizing hospital blood bank telemetry...</p>
          </div>
        ) : requests.length === 0 ? (
          <div className="p-12 text-center bg-surface-container-lowest rounded-3xl border border-outline-variant/40 space-y-3">
            <span className="material-symbols-outlined text-4xl text-amber-600" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
            <h3 className="text-base font-black text-on-surface">No Clinical Cases in Queue</h3>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              All active clinical blood requests have been transfused or completed.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {requests.map((req) => {
              const isCompleted = req.lifecycle === "completed";
              const isArrived = req.lifecycle === "arrived";
              const isEnRoute = req.lifecycle === "en_route";

              return (
                <div
                  key={req._id || req.id}
                  className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:border-amber-500/40 relative overflow-hidden group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-outline-variant/20">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-600 to-yellow-600 text-white font-black text-xl flex items-center justify-center shadow-lg shadow-amber-500/20 shrink-0">
                        {req.bloodType}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-lg font-black text-on-surface">{req.patientName}</h3>
                          <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200">
                            {req.priority || "CRITICAL"}
                          </span>
                          {req.verifiedByDoctor ? (
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 flex items-center gap-1">
                              <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                              <span>MD Verified (AI 95+)</span>
                            </span>
                          ) : (
                            <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-red-500/10 text-red-600 border border-red-500/20">
                              Unverified Family Broadcast
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant font-medium mt-1 flex items-center gap-2">
                          <span className="material-symbols-outlined text-sm text-amber-600">domain</span>
                          <span>{req.hospital} · {req.units || 2} Units Needed · Case #{req.patientCaseId || "SURG-102"}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {!req.verifiedByDoctor && !isCompleted && (
                        <button
                          onClick={() => handleVerifyRequest(req._id)}
                          className="px-4 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold shadow-md hover:bg-amber-700 transition-all flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                          <span>Verify Clinical Need</span>
                        </button>
                      )}

                      {!isCompleted && (
                        <button
                          onClick={() => handleSignOffDonation(req)}
                          className={`px-4 py-2.5 rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5 ${
                            isArrived
                              ? "bg-emerald-600 text-white hover:bg-emerald-700 animate-bounce shadow-emerald-500/30"
                              : "bg-surface-container-low border border-outline-variant text-on-surface hover:bg-emerald-600 hover:text-white hover:border-emerald-600"
                          }`}
                        >
                          <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>how_to_reg</span>
                          <span>{isArrived ? "Hero Waiting in ER: Sign Off Transfusion 💉" : "Certify Transfusion Complete"}</span>
                        </button>
                      )}

                      {isCompleted && (
                        <span className="px-4 py-2 rounded-xl bg-emerald-500/10 text-emerald-600 font-extrabold text-xs border border-emerald-500/20 flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          <span>Transfusion Certified & Logged</span>
                        </span>
                      )}

                      <button
                        onClick={() => onOpenChat && onOpenChat(req)}
                        className="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface text-xs font-bold hover:border-amber-500 transition-all flex items-center gap-1.5"
                        title="Open Emergency Communications"
                      >
                        <span className="material-symbols-outlined text-base">forum</span>
                        <span>Chat</span>
                      </button>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30">
                    <div>
                      <span className="font-bold text-on-surface">Clinical Notes:</span>{" "}
                      <span className="text-on-surface-variant">{req.description || "Emergency transfusion required."}</span>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] font-mono shrink-0">
                      <span>Responding Donor: <strong className="text-primary">{req.acceptedDonorName || "Waiting for Match"}</strong></span>
                      <span>Status: <strong className={isCompleted ? "text-emerald-600" : isArrived ? "text-emerald-600" : isEnRoute ? "text-amber-600" : "text-primary"}>{req.lifecycle?.toUpperCase()}</strong></span>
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
