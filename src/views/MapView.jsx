import React, { useState, useEffect } from "react";
import { socketService } from "../services/socket";

export default function MapView({ selectedRequest, onBack }) {
  const [eta, setEta] = useState(selectedRequest?.liveRoute?.etaMinutes ?? 12);
  const [lat, setLat] = useState(selectedRequest?.liveRoute?.currentLat ?? 30.278);
  const [lng, setLng] = useState(selectedRequest?.liveRoute?.currentLng ?? -97.730);
  const [status, setStatus] = useState(selectedRequest?.lifecycle || "en_route");

  useEffect(() => {
    // Listen for live location updates from Socket.io
    const handleLocUpdate = (data) => {
      if (!selectedRequest || data.requestId === selectedRequest._id) {
        setLat(data.currentLat);
        setLng(data.currentLng);
        setEta(data.etaMinutes);
      }
    };

    const handleArrived = (data) => {
      if (!selectedRequest || data.requestId === selectedRequest._id) {
        setStatus("arrived");
        setEta(0);
      }
    };

    socketService.on("location_update", handleLocUpdate);
    socketService.on("donor_arrived", handleArrived);

    // Simulated GPS tick every 5 seconds if en_route for live visual feedback
    const interval = setInterval(() => {
      if (status === "en_route" && eta > 1) {
        setEta((prev) => Math.max(1, prev - 1));
        setLat((prev) => +(prev + 0.0005).toFixed(4));
        setLng((prev) => +(prev + 0.0003).toFixed(4));
      } else if (status === "en_route" && eta === 1) {
        setStatus("arrived");
        setEta(0);
        if (selectedRequest?._id) {
          socketService.arriveDonor({ requestId: selectedRequest._id, donorName: selectedRequest.acceptedDonorName || "Alex Rivera" });
        }
      }
    }, 6000);

    return () => {
      socketService.off("location_update", handleLocUpdate);
      socketService.off("donor_arrived", handleArrived);
      clearInterval(interval);
    };
  }, [selectedRequest, status, eta]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-surface-dim p-6 rounded-3xl border border-outline-variant/40 shadow-lg">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-3 rounded-2xl bg-surface-container-low hover:bg-surface-container text-on-surface transition-all flex items-center justify-center shadow-xs"
          >
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-on-surface">Live GPS Emergency Route Tracker</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-600 text-xs font-extrabold border border-amber-500/20 animate-pulse flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                <span>GPS Telemetry Active</span>
              </span>
            </div>
            <p className="text-xs text-on-surface-variant font-medium mt-0.5">
              Tracking responding hero transit to {selectedRequest?.hospital || "City Medical Center"} ER Trauma Ward
            </p>
          </div>
        </div>

        {/* ETA Badge */}
        <div className="flex items-center gap-4 bg-surface-container-low p-4 rounded-2xl border border-outline-variant/30">
          <div className="text-right">
            <span className="text-[10px] font-extrabold uppercase text-on-surface-variant block">Estimated Arrival</span>
            <span className="text-2xl font-black font-mono text-primary">
              {status === "arrived" ? "ARRIVED AT ER 🏥" : `${eta} MINS`}
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-primary text-white flex items-center justify-center font-black shadow-md">
            <span className="material-symbols-outlined text-2xl animate-bounce">local_shipping</span>
          </div>
        </div>
      </div>

      {/* Main Interactive Simulated Radar Map Box */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Radar Map Surface (2 columns) */}
        <div className="lg:col-span-2 bg-slate-900 rounded-3xl border border-slate-700/60 p-6 sm:p-10 relative overflow-hidden min-h-[460px] flex items-center justify-center shadow-2xl group">
          
          {/* Radar Background Grid & Sweeping Ring */}
          <div className="absolute inset-0 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:24px_24px] opacity-20" />
          <div className="absolute w-96 h-96 rounded-full border border-blue-500/20 animate-ping pointer-events-none" />
          <div className="absolute w-[500px] h-[500px] rounded-full border border-blue-500/10 pointer-events-none" />

          {/* Hospital ER Destination Icon (Center/Right) */}
          <div className="absolute right-[20%] top-[40%] flex flex-col items-center z-20">
            <div className="w-16 h-16 rounded-3xl bg-red-600 text-white flex items-center justify-center shadow-2xl shadow-red-500/50 border-2 border-white animate-pulse">
              <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>local_hospital</span>
            </div>
            <div className="mt-2 px-3 py-1 bg-black/80 backdrop-blur-md rounded-lg text-white font-black text-xs border border-white/20 whitespace-nowrap shadow-lg">
              🏥 {selectedRequest?.hospital || "City Medical Center"} (ER Ward)
            </div>
          </div>

          {/* Moving Donor Icon (Animated transit from left to right) */}
          <div
            className="absolute z-30 transition-all duration-1000 flex flex-col items-center"
            style={{
              left: status === "arrived" ? "75%" : `${Math.min(75, 25 + (12 - eta) * 4.2)}%`,
              top: status === "arrived" ? "42%" : `${Math.max(38, 55 - (12 - eta) * 1.2)}%`
            }}
          >
            <div className="w-14 h-14 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-2xl shadow-emerald-500/60 border-2 border-white">
              <span className="material-symbols-outlined text-2xl animate-spin-slow">directions_car</span>
            </div>
            <div className="mt-2 px-3 py-1 bg-emerald-950/90 text-emerald-300 rounded-lg font-mono font-black text-xs border border-emerald-500/40 whitespace-nowrap shadow-lg flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Hero: {selectedRequest?.acceptedDonorName || "Alex Rivera"}</span>
            </div>
          </div>

          {/* Route Connection Line (Simulated SVG dashed line) */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40 z-10">
            <line x1="25%" y1="55%" x2="80%" y2="40%" stroke="#10b981" strokeWidth="4" strokeDasharray="8 8" />
          </svg>

          {/* Bottom Telemetry Bar on Map */}
          <div className="absolute bottom-4 left-4 right-4 bg-black/60 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex flex-wrap items-center justify-between text-white text-xs gap-4 z-40">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-emerald-400">satellite_alt</span>
              <div>
                <p className="font-extrabold text-white">Satellite GPS Telemetry · 5G Low-Latency</p>
                <p className="text-[11px] font-mono text-slate-300">Lat: {lat} °N · Lng: {lng} °W · Speed: 38 MPH</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded bg-white/10 text-slate-200 font-mono text-[10px] uppercase font-bold border border-white/15">
                Distance: ~{+(eta * 0.12).toFixed(1)} Miles
              </span>
            </div>
          </div>

        </div>

        {/* Right Sidebar: Patient & Responder Specs */}
        <div className="bg-white dark:bg-surface-dim rounded-3xl p-6 sm:p-8 border border-outline-variant/40 shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-outline-variant/20">
              <div>
                <h3 className="font-black text-lg text-on-surface">Dispatch Summary</h3>
                <p className="text-xs text-on-surface-variant font-mono">Case #{selectedRequest?.patientCaseId || "ER-9921"}</p>
              </div>
              <span className="w-12 h-12 rounded-2xl bg-red-600 text-white font-black text-lg flex items-center justify-center shadow-md">
                {selectedRequest?.bloodType || "O-"}
              </span>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-1">
                <span className="text-[10px] font-bold text-on-surface-variant uppercase">Patient & Ward</span>
                <p className="font-extrabold text-sm text-on-surface">{selectedRequest?.patientName || "Emergency Trauma Case"}</p>
                <p className="text-on-surface-variant">{selectedRequest?.hospital || "City Medical Center"} · Ward 4B</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-950 dark:text-emerald-200 space-y-1">
                <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300 uppercase">Responding Donor Hero</span>
                <p className="font-extrabold text-sm text-emerald-900 dark:text-emerald-100">{selectedRequest?.acceptedDonorName || "Alex Rivera"}</p>
                <p className="font-mono text-emerald-800 dark:text-emerald-200">Phone: {selectedRequest?.acceptedDonorPhone || "+1 (555) 019-9988"}</p>
              </div>

              <div className="p-4 rounded-2xl bg-surface-container-low border border-outline-variant/30 space-y-2">
                <div className="flex justify-between font-bold">
                  <span>Units Required:</span>
                  <span className="font-mono">{selectedRequest?.units || 2} Units</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Priority Urgency:</span>
                  <span className="text-red-600 uppercase font-extrabold">{selectedRequest?.priority || "CRITICAL"}</span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>AI Compatibility:</span>
                  <span className="text-purple-600 font-mono">98% Match</span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-outline-variant/20">
            <button
              onClick={() => alert(`Calling responding donor ${selectedRequest?.acceptedDonorName || "Alex Rivera"} at ${selectedRequest?.acceptedDonorPhone || "+1 (555) 019-9988"}...`)}
              className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-700 text-white font-bold rounded-xl shadow-md hover:scale-102 active:scale-98 transition-all flex items-center justify-center gap-2 text-xs"
            >
              <span className="material-symbols-outlined text-base">call</span>
              <span>Call Responding Donor</span>
            </button>
            
            <button
              onClick={() => alert("Hospital triage desk has been alerted to prep ER bed and transfusion unit.")}
              className="w-full py-3 bg-surface-container-low border border-outline-variant text-on-surface font-bold rounded-xl hover:bg-surface-container transition-all flex items-center justify-center gap-2 text-xs"
            >
              <span className="material-symbols-outlined text-base">notifications_active</span>
              <span>Alert Hospital Triage Desk</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
