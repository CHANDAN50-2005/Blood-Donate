import React from "react";

/** Digital Donor Card with QR code */
export default function DonorCard({ user, setActiveView }) {
  const qrData = encodeURIComponent(`VitalPulse|${user.donorCardId}|${user.name}|${user.bloodType}|Donations:${user.totalUnits}`);
  const qrUrl  = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${qrData}&color=b7131a&bgcolor=ffffff&margin=10`;

  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center py-8 animate-fadeIn">
      {/* Back button */}
      <button
        onClick={() => setActiveView("profile")}
        className="self-start flex items-center gap-2 text-on-surface-variant hover:text-on-surface mb-8 transition-colors"
      >
        <span className="material-symbols-outlined">arrow_back</span>
        <span className="font-semibold text-sm">Back to Profile</span>
      </button>

      <p className="text-on-surface-variant text-sm mb-6 text-center max-w-sm">
        Show this card at any VitalPulse partner hospital for instant check-in and priority processing.
      </p>

      {/* Card */}
      <div className="relative w-full max-w-sm animate-scaleUp">
        {/* Glow */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-primary-container/30 rounded-3xl blur-xl scale-95" />

        <div className="relative bg-gradient-to-br from-[#1a0505] via-[#2d0a0b] to-[#1a0505] rounded-3xl overflow-hidden border border-primary/30 shadow-2xl">
          {/* Card background pattern */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{ backgroundImage: "radial-gradient(#ff5252 1px, transparent 1px)", backgroundSize: "16px 16px" }}
          />

          {/* Top band */}
          <div className="bg-gradient-to-r from-primary to-primary-container px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-white text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
              <span className="text-white font-extrabold text-lg tracking-tight">VitalPulse</span>
            </div>
            <span className="text-white/70 text-xs font-bold uppercase tracking-widest">Donor ID</span>
          </div>

          {/* Card body */}
          <div className="px-6 py-6 flex gap-6">
            {/* Left: avatar + info */}
            <div className="flex-1">
              <div className="w-20 h-20 rounded-2xl overflow-hidden ring-4 ring-primary/30 shadow-lg mb-4">
                <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
              </div>
              <h2 className="text-white font-bold text-lg leading-tight mb-1">{user.name}</h2>
              <p className="text-white/50 text-xs mb-4">{user.email}</p>

              <div className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
                  </div>
                  <div>
                    <p className="text-white/40 text-[9px] uppercase font-bold">Blood Type</p>
                    <p className="text-primary font-extrabold text-lg leading-none">{user.bloodType}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
                    <span className="material-symbols-outlined text-white/70 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                  </div>
                  <div>
                    <p className="text-white/40 text-[9px] uppercase font-bold">Donations</p>
                    <p className="text-white font-bold text-base leading-none">{user.totalUnits}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-amber-500/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-amber-400 text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
                  </div>
                  <div>
                    <p className="text-white/40 text-[9px] uppercase font-bold">Status</p>
                    <p className="text-amber-400 font-bold text-sm leading-none">{user.status}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: QR */}
            <div className="flex flex-col items-center gap-3">
              <div className="bg-white p-2 rounded-xl shadow-inner">
                <img
                  src={qrUrl}
                  alt="Donor QR Code"
                  className="w-[120px] h-[120px] rounded-lg"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              </div>
              <p className="text-white/30 text-[9px] font-bold text-center">Scan to verify</p>
            </div>
          </div>

          {/* Card ID + footer */}
          <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
            <div>
              <p className="text-white/30 text-[9px] uppercase font-bold">Card ID</p>
              <p className="text-white/70 text-xs font-mono font-bold">{user.donorCardId}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`w-2 h-2 rounded-full ${user.isAvailable ? "bg-green-400 animate-pulse" : "bg-gray-500"}`} />
              <span className={`text-[10px] font-bold ${user.isAvailable ? "text-green-400" : "text-gray-400"}`}>
                {user.isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Share / Download buttons */}
      <div className="flex gap-3 mt-8">
        <button className="flex items-center gap-2 px-5 py-3 bg-primary text-white font-bold rounded-full text-sm hover:scale-105 active:scale-95 transition-all shadow-lg shadow-primary/20">
          <span className="material-symbols-outlined text-sm">share</span>
          Share Card
        </button>
        <button className="flex items-center gap-2 px-5 py-3 bg-surface-container-highest text-on-surface font-bold rounded-full text-sm hover:bg-surface-container-high transition-colors border border-outline-variant/30">
          <span className="material-symbols-outlined text-sm">download</span>
          Save as Image
        </button>
      </div>

      {/* Info note */}
      <p className="text-on-surface-variant text-xs mt-6 text-center max-w-xs">
        This card auto-updates. Hospitals can scan the QR to verify your blood type and donation history instantly.
      </p>
    </div>
  );
}
