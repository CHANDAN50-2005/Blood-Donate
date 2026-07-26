import React from "react";

const RANK_COLORS  = ["#f59e0b", "#94a3b8", "#b45309"];
const RANK_LABELS  = ["🥇", "🥈", "🥉"];

/** Leaderboard card showing top regional donors */
export default function LeaderboardCard({ donors, currentUserName }) {
  return (
    <div className="space-y-3">
      {donors.map((donor, idx) => {
        const isMe = donor.name === currentUserName;
        return (
          <div
            key={donor.rank}
            className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
              isMe
                ? "bg-primary/5 border-primary/30 ring-1 ring-primary/20"
                : "bg-surface-container-lowest border-outline-variant/20 hover:border-primary/20"
            }`}
          >
            {/* Rank */}
            <div className="w-8 text-center">
              {idx < 3 ? (
                <span className="text-xl">{RANK_LABELS[idx]}</span>
              ) : (
                <span className="text-sm font-bold text-on-surface-variant">#{donor.rank}</span>
              )}
            </div>

            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm">
                <img src={donor.avatarUrl} alt={donor.name} className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-1 -right-1 text-[10px] bg-primary text-white px-1 rounded-full font-bold">
                {donor.bloodType}
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className={`font-bold text-sm truncate ${isMe ? "text-primary" : "text-on-surface"}`}>
                {donor.name} {isMe && <span className="text-[10px] font-normal">(you)</span>}
              </p>
              <p className="text-[11px] text-on-surface-variant">{donor.totalUnits} donations • {donor.badge}</p>
            </div>

            {/* Points */}
            <div className="text-right flex-shrink-0">
              <p className="font-bold text-sm text-amber-500">{donor.points.toLocaleString()}</p>
              <p className="text-[10px] text-on-surface-variant">pts</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
