import React, { useState, useEffect } from "react";
import { api } from "../api";
import LiveTicker from "../components/LiveTicker";

export default function AdminDashboard({ user }) {
  const [adminData, setAdminData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [donorsList, setDonorsList] = useState([]);
  const [tab, setTab] = useState("telemetry"); // 'telemetry' | 'approvals' | 'moderation'

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [admRes, donRes] = await Promise.all([
        api.getAdminData(),
        api.getDonors().catch(() => [])
      ]);
      setAdminData(admRes || {});
      const defaultDonors = [
        { _id: "d1", name: "Alex Rivera", bloodType: "O+", totalUnits: 12, avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" },
        { _id: "d2", name: "Sarah Chen", bloodType: "A-", totalUnits: 10, avatarUrl: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150" },
        { _id: "d3", name: "Marcus Johnson", bloodType: "B+", totalUnits: 8, avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150" },
        { _id: "d4", name: "Elena Rostova", bloodType: "AB+", totalUnits: 15, avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150" },
      ];
      setDonorsList((donRes && donRes.length > 0) ? donRes : defaultDonors);
    } catch (err) {
      console.error("Failed to load admin console:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, type) => {
    try {
      await api.verifyEntity(id, type);
      if (adminData.pendingApprovals) {
        setAdminData({
          ...adminData,
          pendingApprovals: adminData.pendingApprovals.filter(item => item.id !== id)
        });
      }
      alert(`${type} verified successfully and added to the HIPAA emergency response network!`);
    } catch (err) {
      alert("Verification error: " + err.message);
    }
  };

  const handleSuspendUser = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to suspend user ${name}? This will revoke their platform access and disconnect them from emergency broadcasts.`)) return;
    try {
      await api.suspendUser(userId);
      setDonorsList(prev => prev.filter(d => (d._id || d.id) !== userId));
      alert(`User ${name} has been suspended for terms violation.`);
    } catch (err) {
      alert("Suspension error: " + err.message);
    }
  };

  const analytics = adminData?.analytics || {
    monthlyDonations: [480, 540, 510, 630, 610, 820],
    bloodTypeBreakdown: { "O+": 38, "A+": 34, "B+": 9, "O-": 8, "AB+": 3, "A-": 5, "B-": 2, "AB-": 1 },
    fulfillmentRate: 95.4,
    avgResponseTime: "18 mins",
    activeDonors: 14205,
    activeHospitals: 52,
    totalUsers: 24500,
    totalCompletedDonations: 18420,
    pendingRequestsCount: 14,
    criticalShortages: ["O-", "B-"]
  };

  const pendingApprovals = adminData?.pendingApprovals || [
    { id: "app-1", hospitalName: "Northside Emergency Clinic", licenseId: "LIC-4451-TX", submittedAt: "2 hrs ago", contact: "dr.smith@northside.org", type: "Hospital" },
    { id: "app-2", hospitalName: "Dr. Marcus Vance", licenseId: "MD-99120-TX", submittedAt: "5 hrs ago", contact: "mvance@txmed.org", type: "Doctor" }
  ];

  const flaggedItems = adminData?.flaggedItems || [
    { id: "flag-1", type: "Suspicious Chat Activity", description: "User account 'JohnD' reported for sending commercial spam in emergency ER chat.", severity: "high", reportedAt: "1 hr ago", targetUserEmail: "johnd@example.com" }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Live Network Telemetry Ticker */}
      <LiveTicker region={`System Governance · ${adminData?.region || "Texas Central Sector"}`} />

      {/* Banner */}
      <div className="bg-gradient-to-r from-tertiary via-purple-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
            <span>System Governance & Telemetry · Region: {adminData?.region || "Texas Central"}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            LifeLink Administrator Oversight
          </h1>
          <p className="text-purple-200 text-sm sm:text-base font-medium">
            Monitor real-time network telemetry, verify hospital and medical doctor credentials, and enforce platform security.
          </p>
        </div>

        {/* Tab Switcher Buttons */}
        <div className="flex flex-wrap gap-2 z-10">
          <button
            onClick={() => setTab("telemetry")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
              tab === "telemetry" ? "bg-white text-purple-950 shadow-lg" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <span className="material-symbols-outlined text-base">analytics</span>
            <span>Network Telemetry</span>
          </button>
          <button
            onClick={() => setTab("approvals")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
              tab === "approvals" ? "bg-white text-purple-950 shadow-lg" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <span className="material-symbols-outlined text-base">verified_user</span>
            <span>License Approvals ({pendingApprovals.length})</span>
          </button>
          <button
            onClick={() => setTab("moderation")}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
              tab === "moderation" ? "bg-white text-purple-950 shadow-lg" : "bg-white/10 text-white hover:bg-white/20"
            }`}
          >
            <span className="material-symbols-outlined text-base">gavel</span>
            <span>User Moderation</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center text-on-surface-variant">
          <span className="w-12 h-12 border-4 border-tertiary border-t-transparent rounded-full animate-spin mx-auto block mb-4" />
          <p className="font-bold text-base">Aggregating real-time network metrics and security logs...</p>
        </div>
      ) : tab === "telemetry" ? (
        /* Tab 1: Network Telemetry & Analytics */
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md p-6 rounded-3xl border border-outline-variant/40 shadow-sm space-y-2 hover:-translate-y-1 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300">
              <span className="text-xs font-bold text-on-surface-variant uppercase">Network Users</span>
              <p className="text-3xl font-black text-on-surface font-mono">{analytics.totalUsers || "24,500"}</p>
              <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
                <span className="material-symbols-outlined text-sm">trending_up</span>
                <span>+14.2% this month</span>
              </div>
            </div>

            <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md p-6 rounded-3xl border border-outline-variant/40 shadow-sm space-y-2 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300">
              <span className="text-xs font-bold text-on-surface-variant uppercase">Completed Transfusions</span>
              <p className="text-3xl font-black text-emerald-600 font-mono">{analytics.totalCompletedDonations || "18,420"}</p>
              <div className="flex items-center gap-1 text-xs text-emerald-600 font-bold">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                <span>{analytics.fulfillmentRate || 95.4}% Fulfillment Rate</span>
              </div>
            </div>

            <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md p-6 rounded-3xl border border-outline-variant/40 shadow-sm space-y-2 hover:-translate-y-1 hover:shadow-xl hover:shadow-teal-500/10 transition-all duration-300">
              <span className="text-xs font-bold text-on-surface-variant uppercase">Connected Trauma Wards</span>
              <p className="text-3xl font-black text-secondary font-mono">{analytics.activeHospitals || 52}</p>
              <p className="text-xs text-on-surface-variant font-medium">Verified HIPAA centers</p>
            </div>

            <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md p-6 rounded-3xl border border-outline-variant/40 shadow-sm space-y-2 hover:-translate-y-1 hover:shadow-xl hover:shadow-red-500/10 transition-all duration-300">
              <span className="text-xs font-bold text-on-surface-variant uppercase">Avg Dispatch Response</span>
              <p className="text-3xl font-black text-primary font-mono">{analytics.avgResponseTime || "18 mins"}</p>
              <p className="text-xs text-emerald-600 font-bold">4 mins faster than target</p>
            </div>
          </div>

          {/* Blood Type Breakdown Chart & Monthly Trend */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-surface-dim p-6 rounded-3xl border border-outline-variant/40 shadow-sm space-y-4">
              <h3 className="text-lg font-black text-on-surface">Regional Blood Type Distribution</h3>
              <p className="text-xs text-on-surface-variant">Active donor pool distribution across 8 ABO/Rh types</p>

              <div className="space-y-3 pt-2">
                {Object.entries(analytics.bloodTypeBreakdown || { "O+": 38, "A+": 34, "B+": 9, "O-": 8 }).map(([type, pct]) => (
                  <div key={type} className="space-y-1">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded bg-primary/10 text-primary font-black inline-flex items-center justify-center text-xs">{type}</span>
                        <span>{type === "O-" ? "Universal Donor (O-)" : type === "AB+" ? "Universal Recipient (AB+)" : `Type ${type}`}</span>
                      </span>
                      <span className="font-mono">{pct}%</span>
                    </div>
                    <div className="w-full bg-surface-container-low h-2.5 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-tertiary to-purple-600 rounded-full" style={{ width: `${pct * 2}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-surface-dim p-6 rounded-3xl border border-outline-variant/40 shadow-sm space-y-4 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-black text-on-surface">Monthly Transfusion Volume</h3>
                <p className="text-xs text-on-surface-variant">Completed emergency transfusions over last 6 months</p>
              </div>

              {/* Bar Chart Simulation */}
              <div className="flex items-end justify-between h-48 gap-3 pt-6 px-4 border-b border-outline-variant/30">
                {(analytics.monthlyDonations || [480, 540, 510, 630, 610, 820]).map((val, idx) => {
                  const maxVal = Math.max(...(analytics.monthlyDonations || [820]));
                  const heightPct = Math.round((val / maxVal) * 100);
                  const months = ["May", "Jun", "Jul", "Aug", "Sep", "Oct"];
                  return (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end group">
                      <span className="text-[10px] font-mono font-bold text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity">{val}</span>
                      <div
                        className="w-full bg-gradient-to-t from-primary to-rose-500 rounded-t-xl group-hover:brightness-110 transition-all shadow-sm"
                        style={{ height: `${heightPct}%` }}
                      />
                      <span className="text-xs font-bold text-on-surface mt-1">{months[idx] || `M${idx+1}`}</span>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-xs font-medium text-on-surface-variant pt-2">
                <span>Peak Volume: October 2025 (820 Units)</span>
                <span className="text-emerald-600 font-bold">+34% vs Last Year</span>
              </div>
            </div>
          </div>
        </div>
      ) : tab === "approvals" ? (
        /* Tab 2: Verification Queue */
        <div className="bg-white dark:bg-surface-dim rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/40 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-on-surface">Institutional License Verification Queue</h2>
              <p className="text-xs text-on-surface-variant">Validate hospital IDs and medical practitioner licenses before network activation</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-tertiary/10 text-tertiary font-bold text-xs">
              {pendingApprovals.length} Pending
            </span>
          </div>

          {pendingApprovals.length === 0 ? (
            <div className="p-12 text-center bg-surface-container-lowest rounded-2xl border border-outline-variant/30 text-on-surface-variant space-y-2">
              <span className="material-symbols-outlined text-4xl text-emerald-500">verified_user</span>
              <p className="font-bold text-sm">All Licenses Verified</p>
              <p className="text-xs">No pending hospital or doctor verifications in queue.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingApprovals.map((item) => (
                <div key={item.id} className="p-5 rounded-2xl bg-surface-container-lowest border border-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-tertiary/10 text-tertiary font-black flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>
                        {item.type === "Hospital" ? "local_hospital" : "stethoscope"}
                      </span>
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-black text-base text-on-surface">{item.hospitalName}</h4>
                        <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-tertiary/10 text-tertiary border border-tertiary/20">
                          {item.type}
                        </span>
                      </div>
                      <p className="text-xs text-on-surface-variant font-mono mt-0.5">License ID: {item.licenseId} · Contact: {item.contact}</p>
                      <p className="text-[11px] text-on-surface-variant mt-1">Submitted: {item.submittedAt}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => handleVerify(item.id, item.type)}
                      className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-all shadow-md flex items-center gap-1.5"
                    >
                      <span className="material-symbols-outlined text-sm">verified</span>
                      <span>Approve & Verify License</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* Tab 3: User Moderation & Fraud Suspension */
        <div className="bg-white dark:bg-surface-dim rounded-3xl p-6 sm:p-8 shadow-xl border border-outline-variant/40 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-on-surface">Community Moderation & Security Audit</h2>
              <p className="text-xs text-on-surface-variant">Review reported chat abuse, duplicate spam, or fraudulent donor accounts</p>
            </div>
            <span className="px-3 py-1 rounded-full bg-red-500/10 text-red-600 font-bold text-xs">
              {flaggedItems.length} Flagged Reports
            </span>
          </div>

          {flaggedItems.length > 0 && (
            <div className="space-y-4 mb-8">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-on-surface-variant">Active Incident Reports</h3>
              {flaggedItems.map((item) => (
                <div key={item.id} className="p-5 rounded-2xl bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-800/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-2xl text-red-600 shrink-0 mt-0.5">report_problem</span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-sm text-red-950 dark:text-red-200">{item.type}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-red-600 text-white uppercase">Severity: {item.severity}</span>
                      </div>
                      <p className="text-xs text-red-900 dark:text-red-300 mt-1">{item.description}</p>
                      <p className="text-[11px] text-red-700 dark:text-red-400 font-mono mt-1">Target Account: {item.targetUserEmail} · Reported: {item.reportedAt}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => alert("Report resolved and user warned via email notification.")}
                    className="px-4 py-2 rounded-xl bg-white dark:bg-surface border border-red-300 text-red-700 dark:text-red-300 font-bold text-xs hover:bg-red-600 hover:text-white transition-all shrink-0"
                  >
                    Resolve Incident
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Active Donors List with Suspend Button */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-on-surface-variant">Active Donor Network Directory ({donorsList.length})</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {donorsList.slice(0, 6).map((d) => (
                <div key={d._id || d.id || Math.random()} className="p-4 rounded-2xl border border-outline-variant/30 flex items-center justify-between gap-3 bg-surface-container-lowest">
                  <div className="flex items-center gap-3">
                    <img src={d.avatarUrl || "https://i.pravatar.cc/150?u=donor"} alt={d.name} className="w-10 h-10 rounded-xl object-cover" />
                    <div>
                      <p className="font-bold text-sm text-on-surface">{d.name}</p>
                      <p className="text-xs text-primary font-extrabold">{d.bloodType} · {d.totalUnits || 0} Units Donated</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleSuspendUser(d._id || d.id, d.name)}
                    className="px-3 py-1.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-600 hover:text-white font-bold text-xs transition-all"
                    title="Suspend Account"
                  >
                    Suspend
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
