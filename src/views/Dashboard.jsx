import React, { useState, useEffect, useMemo } from "react";
import { api } from "../api";
import { socketService } from "../services/socket";
import DonorCard from "./DonorCard";
import LiveTicker from "../components/LiveTicker";
import ABOCompatibilityMatrix from "../components/ABOCompatibilityMatrix";

export default function Dashboard({ user, onUpdateUser, onOpenChat, onNavigateToMap }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAvailable, setIsAvailable] = useState(user?.isAvailable ?? true);
  const [rankedData, setRankedData] = useState(null);
  const [evaluatingReqId, setEvaluatingReqId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("all"); // 'all' | 'critical' | 'o-neg' | 'verified'

  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      const matchSearch = !searchQuery || (
        req.patientName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.hospital?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.bloodType?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      if (!matchSearch) return false;
      if (filterType === "critical") return req.priority?.toLowerCase() === "critical";
      if (filterType === "o-neg") return req.bloodType === "O-";
      if (filterType === "verified") return req.verifiedByDoctor === true;
      return true;
    });
  }, [requests, searchQuery, filterType]);


  useEffect(() => {
    if (user && user.isAvailable !== undefined) {
      setIsAvailable(user.isAvailable);
    }
  }, [user]);

  useEffect(() => {
    fetchActiveRequests();

    socketService.on("new_emergency_alert", (newReq) => {
      setRequests((prev) => [newReq, ...prev]);
    });
    socketService.on("request_accepted", (updatedReq) => {
      setRequests((prev) => prev.map((r) => (r._id === updatedReq._id ? updatedReq : r)));
    });

    return () => {
      socketService.off("new_emergency_alert");
      socketService.off("request_accepted");
    };
  }, []);

  const fetchActiveRequests = async () => {
    setLoading(true);
    try {
      const res = await api.getRequests();
      setRequests(res.filter(r => r.lifecycle !== "closed" && r.lifecycle !== "completed"));
    } catch (err) {
      console.error("Failed to load requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAvailability = async () => {
    const nextVal = !isAvailable;
    setIsAvailable(nextVal);
    try {
      const updated = await api.updateUser({ isAvailable: nextVal });
      if (onUpdateUser) onUpdateUser(updated);
    } catch (err) {
      alert("Failed to update availability: " + err.message);
      setIsAvailable(!nextVal);
    }
  };

  const handleAIMatchScore = async (reqDoc) => {
    setEvaluatingReqId(reqDoc._id);
    try {
      const res = await api.rankDonors(reqDoc);
      const myMatch = res.rankedDonors?.find(d => (d._id || d.id) === (user?._id || user?.id));
      if (myMatch) {
        setRankedData({ requestId: reqDoc._id, ...myMatch });
      } else {
        setRankedData({ requestId: reqDoc._id, aiScore: 40, matchReason: "Compatible region donor" });
      }
    } catch (err) {
      console.error("AI ranking error:", err);
    } finally {
      setEvaluatingReqId(null);
    }
  };

  const handleAcceptRequest = (reqDoc) => {
    if (!isAvailable) {
      if (!window.confirm("You are currently marked as Unavailable. Switch to Available and accept this emergency?")) return;
      handleToggleAvailability();
    }
    socketService.acceptRequest({
      requestId: reqDoc._id,
      donorId: user?._id || "demo-donor",
      donorName: user?.name || "Alex Rivera",
      donorPhone: user?.phone || "+1 (555) 123-4567",
      donorLat: user?.location?.lat || 30.27,
      donorLng: user?.location?.lng || -97.75
    });
    alert(`You have accepted the emergency response for ${reqDoc.patientName}! Live GPS route tracking has initiated.`);
    if (onNavigateToMap) onNavigateToMap(reqDoc);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Live Network Telemetry Ticker */}
      <LiveTicker region={user?.location?.city ? `${user.location.city} Emergency Sector` : "Texas Central Trauma Sector"} />

      {/* Top Welcome Banner & Availability Switch */}
      <div className="bg-gradient-to-r from-primary via-primary-container to-secondary rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-2 z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
            <span>Verified Hero Hub · Level: {user?.status || "Gold Donor"}</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
            Welcome back, {user?.name || "Alex Rivera"}!
          </h1>
          <p className="text-white/90 text-sm sm:text-base font-medium">
            You are currently eligible to donate Whole Blood. Keep your GPS emergency radar active to respond to local trauma alerts.
          </p>
        </div>

        {/* Big Toggle Switch */}
        <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/20 flex flex-col items-center sm:items-end gap-3 z-10 shrink-0">
          <span className="text-xs font-bold uppercase tracking-wider text-white/80">Emergency Radar Status</span>
          <button
            type="button"
            onClick={handleToggleAvailability}
            className={`px-6 py-3 rounded-2xl font-black text-sm flex items-center gap-2.5 transition-all shadow-lg hover:scale-105 active:scale-95 ${
              isAvailable
                ? "bg-emerald-500 text-white shadow-emerald-500/30"
                : "bg-surface-container-high text-on-surface-variant"
            }`}
          >
            <span className={`w-3 h-3 rounded-full ${isAvailable ? "bg-white animate-ping" : "bg-on-surface-variant"}`} />
            <span>{isAvailable ? "AVAILABLE FOR EMERGENCIES" : "UNAVAILABLE (SLEEP MODE)"}</span>
          </button>
          <span className="text-[10px] text-white/70 text-center sm:text-right">
            {isAvailable ? "Receiving push broadcasts within 15 miles" : "Muted from urgent trauma broadcasts"}
          </span>
        </div>
      </div>

      {/* Gamification, Stats & Donor Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Stats & Gamification Progress */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* 4 Stat Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md p-5 rounded-2xl border border-outline-variant/40 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10 transition-all duration-300 group">
              <div className="flex items-center justify-between text-primary mb-2">
                <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>bloodtype</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-primary/10">Lifetime</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-on-surface font-mono">{user?.totalUnits || 12}</p>
              <p className="text-xs font-bold text-on-surface-variant mt-0.5">Units Donated</p>
            </div>

            <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md p-5 rounded-2xl border border-outline-variant/40 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-red-500/10 transition-all duration-300 group">
              <div className="flex items-center justify-between text-red-600 mb-2">
                <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-red-50 text-red-600">3x Multiplier</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-on-surface font-mono">{user?.livesSaved || 36}</p>
              <p className="text-xs font-bold text-on-surface-variant mt-0.5">Lives Saved</p>
            </div>

            <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md p-5 rounded-2xl border border-outline-variant/40 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 transition-all duration-300 group">
              <div className="flex items-center justify-between text-amber-600 mb-2">
                <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>military_tech</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-amber-50 text-amber-600">Rewards</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-on-surface font-mono">{user?.rewardPoints || 2400}</p>
              <p className="text-xs font-bold text-on-surface-variant mt-0.5">Hero Points</p>
            </div>

            <div className="bg-white/90 dark:bg-surface-dim/90 backdrop-blur-md p-5 rounded-2xl border border-outline-variant/40 shadow-sm hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 group">
              <div className="flex items-center justify-between text-emerald-600 mb-2">
                <span className="material-symbols-outlined text-2xl group-hover:scale-110 transition-transform" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-600">56-Day Rule</span>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-emerald-600 font-mono">0 DAYS</p>
              <p className="text-xs font-bold text-on-surface-variant mt-0.5">Eligible Now!</p>
            </div>
          </div>

          {/* Gamification Progress & Badges */}
          <div className="bg-white dark:bg-surface-dim p-6 rounded-3xl border border-outline-variant/40 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-black text-on-surface flex items-center gap-2">
                  <span>Next Milestone: Platinum Hero Card</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-primary/10 text-primary font-bold">Level 4</span>
                </h3>
                <p className="text-xs text-on-surface-variant">Donate 3 more times to unlock Platinum VIP health screenings</p>
              </div>
              <span className="text-lg font-black font-mono text-primary">80%</span>
            </div>

            <div className="w-full bg-surface-container-low h-3.5 rounded-full overflow-hidden p-0.5 border border-outline-variant/30">
              <div className="w-[80%] h-full bg-gradient-to-r from-primary to-secondary rounded-full transition-all duration-1000" />
            </div>

            {/* Badges */}
            <div className="pt-2 border-t border-outline-variant/20">
              <p className="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant mb-3">Earned Achievements & Badges</p>
              <div className="flex flex-wrap gap-2.5">
                {(user?.badges || ["Universal Donor", "Speed Demon", "Life Saver III"]).map((badge, idx) => (
                  <div
                    key={idx}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs font-bold flex items-center gap-2 shadow-2xs hover:scale-105 transition-transform"
                  >
                    <span className="material-symbols-outlined text-base text-amber-600" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {idx === 0 ? "military_tech" : idx === 1 ? "flash_on" : "shield"}
                    </span>
                    <span>{badge}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

        {/* Right Col: Digital Donor ID Card */}
        <div className="flex flex-col justify-between">
          <DonorCard user={user} />
        </div>
      </div>

      {/* Interactive ABO Compatibility Matrix */}
      <ABOCompatibilityMatrix defaultType={user?.bloodType || "O+"} />

      {/* Live Emergency Alerts Queue */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-on-surface flex items-center gap-2">
              <span>Live Emergency Radar Queue</span>
              <span className="px-2.5 py-0.5 rounded-full bg-red-600/10 text-red-600 text-xs font-extrabold border border-red-500/20 animate-pulse">
                {filteredRequests.length} Urgent Broadcasts
              </span>
            </h2>
            <p className="text-xs text-on-surface-variant">
              Algorithmic compatibility matching for donors within your 15-mile vicinity
            </p>
          </div>
          <button onClick={fetchActiveRequests} className="p-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface-variant hover:text-primary transition-all self-start md:self-center">
            <span className={`material-symbols-outlined ${loading ? "animate-spin" : ""}`}>refresh</span>
          </button>
        </div>

        {/* Search Bar & Filter Pills */}
        <div className="bg-white/80 dark:bg-surface-dim/80 backdrop-blur-md p-4 rounded-2xl border border-outline-variant/40 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search hospital, patient, or blood group..."
              className="w-full pl-10 pr-4 py-2 bg-surface-container-low border border-outline-variant rounded-xl text-xs text-on-surface outline-none focus:border-primary transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface">
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto justify-start md:justify-end">
            {[
              { id: "all", label: "All Alerts", icon: "emergency" },
              { id: "critical", label: "🚨 Critical Priority", icon: "warning" },
              { id: "o-neg", label: "O- Universal Only", icon: "bloodtype" },
              { id: "verified", label: "MD Verified", icon: "verified" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterType(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  filterType === tab.id
                    ? "bg-primary text-white shadow-md shadow-primary/20 scale-102"
                    : "bg-surface-container-low border border-outline-variant/40 text-on-surface-variant hover:text-on-surface hover:bg-surface-container"
                }`}
              >
                <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-on-surface-variant">
            <span className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto block mb-4" />
            <p className="font-bold text-sm">Scanning regional trauma wards and emergency broadcasts...</p>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="p-12 text-center bg-surface-container-lowest rounded-3xl border border-outline-variant/40 space-y-2">
            <span className="material-symbols-outlined text-4xl text-emerald-500" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
            <h3 className="text-base font-black text-on-surface">No Matching Alerts Found</h3>
            <p className="text-xs text-on-surface-variant max-w-md mx-auto">
              No emergency broadcasts match your current filter criteria ({searchQuery || filterType}). Try clearing filters to see all sector alerts!
            </p>
            {(searchQuery || filterType !== "all") && (
              <button
                onClick={() => { setSearchQuery(""); setFilterType("all"); }}
                className="mt-3 px-4 py-2 rounded-xl bg-primary text-white text-xs font-bold shadow-sm hover:bg-primary/90"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {filteredRequests.map((req) => {
              const isAcceptedByMe = req.acceptedDonorId === (user?._id || user?.id) || req.acceptedDonorName === user?.name;
              const aiInfo = rankedData?.requestId === req._id ? rankedData : null;

              return (
                <div
                  key={req._id || req.id}
                  className={`bg-white dark:bg-surface-dim rounded-3xl p-6 sm:p-8 shadow-xl border transition-all relative overflow-hidden ${
                    isAcceptedByMe ? "border-amber-500 shadow-amber-500/10" : "border-outline-variant/40 hover:border-primary/40"
                  }`}
                >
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
                              <span>MD Verified</span>
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-on-surface-variant font-medium mt-1 flex items-center gap-2">
                          <span className="material-symbols-outlined text-sm text-primary">local_hospital</span>
                          <span>{req.hospital} · {req.units || 2} Units Required · {req.distance || "1.2 mi away"}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleAIMatchScore(req)}
                        disabled={evaluatingReqId === req._id}
                        className="px-3.5 py-2.5 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-700 dark:text-purple-300 hover:bg-purple-500/20 text-xs font-bold flex items-center gap-1.5 transition-all"
                        title="Calculate my AI compatibility score for this case"
                      >
                        <span className={`material-symbols-outlined text-base text-purple-600 ${evaluatingReqId === req._id ? "animate-spin" : ""}`} style={{ fontVariationSettings: "'FILL' 1" }}>
                          auto_awesome
                        </span>
                        <span>{aiInfo ? `AI Match: ${aiInfo.aiScore}%` : "AI Smart Match"}</span>
                      </button>

                      <button
                        onClick={() => onOpenChat && onOpenChat(req)}
                        className="px-3.5 py-2.5 rounded-xl bg-surface-container-low border border-outline-variant text-on-surface text-xs font-bold hover:border-primary transition-all flex items-center gap-1.5"
                      >
                        <span className="material-symbols-outlined text-base">forum</span>
                        <span>Chat</span>
                      </button>

                      {isAcceptedByMe ? (
                        <button
                          onClick={() => onNavigateToMap && onNavigateToMap(req)}
                          className="px-5 py-2.5 rounded-xl bg-amber-500 text-amber-950 font-black text-xs shadow-md shadow-amber-500/30 animate-pulse flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-base">navigation</span>
                          <span>En Route (View Map)</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleAcceptRequest(req)}
                          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 text-white font-black text-xs shadow-lg shadow-red-500/30 hover:scale-105 active:scale-95 transition-all flex items-center gap-1.5"
                        >
                          <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                          <span>Accept & Respond</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* AI Match Explanation Box */}
                  {aiInfo && (
                    <div className="mt-4 p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/40 text-purple-900 dark:text-purple-200 text-xs flex items-center justify-between animate-fadeIn">
                      <div className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-xl text-purple-600" style={{ fontVariationSettings: "'FILL' 1" }}>stars</span>
                        <div>
                          <p className="font-bold">Why You Are a Match: {aiInfo.matchReason}</p>
                          <p className="text-[11px] text-purple-700 dark:text-purple-300 mt-0.5">Estimated transit time by vehicle: ~{aiInfo.estimatedArrivalMinutes || 12} minutes ({req.distance || "1.2 mi"}).</p>
                        </div>
                      </div>
                      <span className="text-base font-black font-mono px-3 py-1 rounded bg-purple-600 text-white shadow-xs">
                        {aiInfo.aiScore}% Match
                      </span>
                    </div>
                  )}

                  <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30">
                    <div>
                      <span className="font-bold text-on-surface">Emergency Description:</span>{" "}
                      <span className="text-on-surface-variant">{req.description || "Urgent whole blood transfusion needed."}</span>
                    </div>
                    <div className="flex items-center gap-4 text-[11px] font-mono shrink-0">
                      <span>Posted: {req.postedAt || "just now"}</span>
                      <span>Reward: <strong className="text-amber-600">+250 Pts</strong></span>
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
