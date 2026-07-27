import React, { useState } from "react";
import LeaderboardCard from "../components/LeaderboardCard";

const BADGES = [
  { id: "first_drop",     icon: "water_drop",    label: "First Drop",       desc: "Completed your first donation",      earned: true,  color: "bg-primary/10 text-primary"                     },
  { id: "lifesaver",      icon: "favorite",       label: "Lifesaver",        desc: "Donated 5 times",                    earned: true,  color: "bg-secondary/10 text-secondary"                 },
  { id: "guardian",       icon: "shield",         label: "Guardian",         desc: "Donated 10 times",                   earned: true,  color: "bg-tertiary-fixed text-on-tertiary-fixed"       },
  { id: "gold_heart",     icon: "star",           label: "Gold Heart",       desc: "Reached Gold Donor status",          earned: true,  color: "bg-amber-100 text-amber-600"                    },
  { id: "emergency_hero", icon: "emergency",      label: "Emergency Hero",   desc: "Responded to a critical request",    earned: true,  color: "bg-error/10 text-error"                         },
  { id: "centurion",      icon: "military_tech",  label: "Centurion",        desc: "Donated 20 times",                   earned: false, color: "bg-surface-container-high text-on-surface-variant" },
  { id: "plasma_pioneer", icon: "science",        label: "Plasma Pioneer",   desc: "Complete a plasma donation",         earned: false, color: "bg-surface-container-high text-on-surface-variant" },
  { id: "community_anchor",icon:"anchor",         label: "Community Anchor", desc: "Refer 3 new donors",                 earned: false, color: "bg-surface-container-high text-on-surface-variant" },
];

const DONATION_TYPES = {
  "Whole Blood": { color: "bg-primary/10 text-primary",   icon: "water_drop" },
  "Power Red":   { color: "bg-error/10 text-error",       icon: "bloodtype"  },
  "Platelets":   { color: "bg-amber-100 text-amber-600",  icon: "science"    },
  "Plasma":      { color: "bg-blue-100 text-blue-600",    icon: "coronavirus"},
};

const MILESTONES = [
  { label: "1 Donation",  units: 1,  icon: "water_drop"    },
  { label: "5 Donations", units: 5,  icon: "favorite"      },
  { label: "10 Donations",units: 10, icon: "shield"        },
  { label: "Platinum (15)",units:15, icon: "military_tech" },
];

const REWARD_OFFERS = [
  { id: "r1", name: "Coffee Voucher",  points: 500,  icon: "coffee",        partner: "Local Café Partners"  },
  { id: "r2", name: "Cinema Pass",     points: 800,  icon: "movie",         partner: "CineWorld Network"    },
  { id: "r3", name: "Gym Day Pass",    points: 600,  icon: "fitness_center", partner: "FitLife Gyms"        },
  { id: "r4", name: "Book Voucher",    points: 400,  icon: "menu_book",     partner: "BookNook Partners"    },
];

export default function Profile({ user, history, leaderboard, setActiveView, onNavigate, onOpenScheduleModal, onUpdateUser }) {
  const [activeTab, setActiveTab] = useState("history");

  const currentUser = user || {
    name: "Alex Rivera",
    email: "alex.rivera@example.com",
    phone: "+1 (555) 234-5678",
    role: "donor",
    status: "Active Hero",
    bloodType: "O+",
    totalUnits: 12,
    livesSaved: 36,
    rewardPoints: 2450,
    isAvailable: true,
    privacyMode: false,
    location: { city: "Austin, TX" },
    proofOfImpact: [
      { status: "Transfused in Emergency Surgery", patientId: "#8842", hospital: "City Hospital", date: "2 weeks ago" }
    ],
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
  };
  const currentHistory = history || [
    { id: "h1", type: "Whole Blood", status: "Completed", hospital: "City Hospital", date: "June 14, 2026", impact: "3 Lives Helped" },
    { id: "h2", type: "Power Red", status: "Completed", hospital: "St. Mary's General", date: "April 10, 2026", impact: "6 Lives Helped" }
  ];
  const currentLeaderboard = leaderboard || [
    { id: 1, name: "Alex Rivera", bloodType: "O+", totalUnits: 12, livesSaved: 36 },
    { id: 2, name: "Sarah Chen", bloodType: "A-", totalUnits: 10, livesSaved: 30 }
  ];

  const handleNav = (target) => {
    const nav = setActiveView || onNavigate;
    if (nav) nav(target);
  };

  const nextMilestone = MILESTONES.find(m => m.units > currentUser.totalUnits);
  const prevMilestone = [...MILESTONES].reverse().find(m => m.units <= currentUser.totalUnits);
  const milestoneProgress = nextMilestone
    ? Math.round(((currentUser.totalUnits - (prevMilestone?.units || 0)) / (nextMilestone.units - (prevMilestone?.units || 0))) * 100)
    : 100;

  const earnedBadges = BADGES.filter(b => b.earned);
  const lockedBadges = BADGES.filter(b => !b.earned);

  const toggleAvailability = () => {
    if (onUpdateUser) onUpdateUser({ ...currentUser, isAvailable: !currentUser.isAvailable });
  };

  const togglePrivacy = () => {
    if (onUpdateUser) onUpdateUser({ ...currentUser, privacyMode: !currentUser.privacyMode });
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Profile Hero */}
      <section className="relative bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/20 shadow-sm">
        <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
          style={{ backgroundImage: "radial-gradient(#b7131a 1.5px, transparent 1.5px)", backgroundSize: "18px 18px" }} />
        <div className="relative z-10 p-8 flex flex-col md:flex-row items-start md:items-center gap-6">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-24 h-24 rounded-2xl overflow-hidden ring-4 ring-primary/20 shadow-lg">
              <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
            </div>
            <span className="absolute -bottom-2 -right-2 bg-amber-400 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-md uppercase tracking-wide">
              {currentUser.status}
            </span>
          </div>

          {/* User Info */}
          <div className="flex-1">
            <h1 className="font-headline-lg text-headline-lg text-on-surface mb-1">{currentUser.name}</h1>
            <p className="text-on-surface-variant font-body-md mb-4">{currentUser.email} • {currentUser.phone}</p>
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full">
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>water_drop</span>
                <span className="font-label-md text-label-md">{currentUser.bloodType}</span>
              </div>
              <div className="flex items-center gap-2 bg-secondary/10 text-secondary px-4 py-2 rounded-full">
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                <span className="font-label-md text-label-md">{currentUser.totalUnits} Donations</span>
              </div>
              <div className="flex items-center gap-2 bg-surface-container-highest text-on-surface px-4 py-2 rounded-full">
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
                <span className="font-label-md text-label-md">~{currentUser.livesSaved} Lives Saved</span>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex flex-col gap-3 flex-shrink-0">
            <button onClick={onOpenScheduleModal}
              className="flex items-center gap-2 bg-gradient-to-r from-primary to-primary-container text-on-primary px-5 py-3 rounded-full font-label-md text-label-md shadow-md shadow-primary/20 hover:scale-105 active:scale-95 transition-transform">
              <span className="material-symbols-outlined text-base">calendar_add_on</span>
              Schedule Donation
            </button>
            <button onClick={() => handleNav("landing")}
              className="flex items-center gap-2 bg-white border border-outline-variant/30 text-on-surface px-5 py-2.5 rounded-full font-label-md text-label-md hover:bg-surface-container-low transition-colors">
              <span className="material-symbols-outlined text-base">qr_code_2</span>
              My Donor Card
            </button>
          </div>
        </div>

        {/* Privacy & Availability Toggles */}
        <div className="relative z-10 px-8 pb-6 flex flex-wrap gap-4">
          {/* Availability toggle */}
          <button onClick={toggleAvailability}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
              currentUser.isAvailable
                ? "bg-secondary/10 border-secondary/30 text-secondary"
                : "bg-surface-container-highest border-outline-variant/20 text-on-surface-variant"
            }`}>
            <div className={`relative w-11 h-6 rounded-full transition-colors ${currentUser.isAvailable ? "bg-secondary" : "bg-surface-container-highest border border-outline-variant"}`}>
              <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-all ${currentUser.isAvailable ? "left-5.5 translate-x-[1px]" : "left-0.5"}`} />
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">
                {currentUser.isAvailable ? "Available to Donate" : "Marked as Unavailable"}
              </p>
              <p className="text-[10px] opacity-70">Toggle visibility to the network</p>
            </div>
            {currentUser.isAvailable && <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse flex-shrink-0" />}
          </button>

          {/* Privacy toggle */}
          <button onClick={togglePrivacy}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
              currentUser.privacyMode
                ? "bg-amber-50 border-amber-200 text-amber-700"
                : "bg-surface-container-lowest border-outline-variant/20 text-on-surface-variant"
            }`}>
            <span className="material-symbols-outlined" style={{ fontVariationSettings: `'FILL' ${currentUser.privacyMode ? 1 : 0}` }}>
              {currentUser.privacyMode ? "lock" : "lock_open"}
            </span>
            <div>
              <p className="font-bold text-sm leading-tight">
                {currentUser.privacyMode ? "Contact Hidden" : "Contact Visible"}
              </p>
              <p className="text-[10px] opacity-70">Reveal only when matched</p>
            </div>
          </button>
        </div>
      </section>

      {/* Stats Row */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: "water_drop",    label: "Total Units",  value: currentUser.totalUnits,                   sub: "donated",       color: "text-primary bg-primary/10"    },
          { icon: "favorite",      label: "Lives Saved",  value: `~${currentUser.livesSaved}`,             sub: "people helped", color: "text-error bg-error/10"        },
          { icon: "star",          label: "Vital Points", value: (currentUser.rewardPoints || currentUser.totalUnits * 200).toLocaleString(), sub: "earned", color: "text-amber-500 bg-amber-50" },
          { icon: "emoji_events",  label: "Badges",       value: earnedBadges.length,               sub: `of ${BADGES.length} earned`, color: "text-secondary bg-secondary/10" },
        ].map(stat => (
          <div key={stat.label}
            className="bg-white rounded-xl p-5 border border-outline-variant/20 shadow-sm bento-card flex flex-col items-start gap-2 transition-all hover:translate-y-[-2px]">
            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${stat.color}`}>
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>{stat.icon}</span>
            </div>
            <p className="font-headline-md text-headline-md text-on-surface leading-none">{stat.value}</p>
            <p className="font-label-md text-label-md text-on-surface-variant">{stat.sub}</p>
            <p className="font-body-sm text-xs text-on-surface-variant/60">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Reward Points CTA */}
      <section className="bg-gradient-to-r from-amber-50 to-amber-100/50 rounded-2xl p-6 border border-amber-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center">
              <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
            </div>
            <div>
              <h2 className="font-bold text-on-surface">Your Reward Points</h2>
              <p className="text-xs text-on-surface-variant">Redeem for perks with partner brands</p>
            </div>
          </div>
          <p className="text-3xl font-extrabold text-amber-600">{(currentUser.rewardPoints || currentUser.totalUnits * 200).toLocaleString()}</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {REWARD_OFFERS.map(offer => {
            const canRedeem = (currentUser.rewardPoints || currentUser.totalUnits * 200) >= offer.points;
            return (
              <div key={offer.id}
                className={`bg-white rounded-xl p-4 border text-center transition-all ${
                  canRedeem ? "border-amber-200 hover:shadow-md cursor-pointer hover:scale-[1.02]" : "border-outline-variant/10 opacity-50"
                }`}>
                <span className="material-symbols-outlined text-2xl text-amber-500 mb-2 block" style={{ fontVariationSettings: "'FILL' 1" }}>{offer.icon}</span>
                <p className="font-bold text-xs text-on-surface leading-tight">{offer.name}</p>
                <p className="text-[10px] text-on-surface-variant mb-2">{offer.partner}</p>
                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${canRedeem ? "bg-amber-100 text-amber-700" : "bg-surface-container-high text-on-surface-variant"}`}>
                  {offer.points} pts
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Milestone Progress */}
      {nextMilestone && (
        <section className="bg-white rounded-2xl border border-outline-variant/20 shadow-sm p-6">
          <div className="flex justify-between items-start mb-5">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">Milestone Progress</h2>
              <p className="text-on-surface-variant text-sm mt-1">
                {nextMilestone.units - currentUser.totalUnits} more donation{nextMilestone.units - currentUser.totalUnits !== 1 ? "s" : ""} to reach{" "}
                <span className="font-bold text-primary">{nextMilestone.label}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="font-headline-md text-headline-md text-primary">{milestoneProgress}%</p>
              <p className="text-xs text-on-surface-variant">complete</p>
            </div>
          </div>
          <div className="h-4 w-full bg-surface-container-high rounded-full overflow-hidden mb-5">
            <div className="h-full bg-gradient-to-r from-primary to-primary-container rounded-full transition-all duration-1000" style={{ width: `${milestoneProgress}%` }} />
          </div>
          <div className="flex justify-between">
            {MILESTONES.map(m => {
              const isReached = currentUser.totalUnits >= m.units;
              return (
                <div key={m.label} className="flex flex-col items-center gap-1">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isReached ? "bg-primary text-on-primary shadow-md shadow-primary/30 scale-110" : "bg-surface-container-high text-on-surface-variant"
                  }`}>
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: `'FILL' ${isReached ? 1 : 0}` }}>{m.icon}</span>
                  </div>
                  <span className={`text-[10px] font-bold text-center max-w-[60px] ${isReached ? "text-primary" : "text-on-surface-variant"}`}>{m.label}</span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Tabs */}
      <section className="bg-white rounded-2xl border border-outline-variant/20 shadow-sm overflow-hidden">
        <div className="flex border-b border-outline-variant/20">
          {["history", "badges", "leaderboard", "impact"].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3.5 font-label-md text-label-md capitalize tracking-wide transition-colors text-sm ${
                activeTab === tab ? "text-primary border-b-2 border-primary bg-primary/5" : "text-on-surface-variant hover:bg-surface-container-high"
              }`}>
              {tab === "history" ? "History" : tab === "badges" ? "Badges" : tab === "leaderboard" ? "🏆 Leaderboard" : "Impact"}
            </button>
          ))}
        </div>

        {/* History Tab */}
        {activeTab === "history" && (
          <div className="p-6">
            {currentHistory.length === 0 ? (
              <div className="text-center py-16">
                <span className="material-symbols-outlined text-6xl text-on-surface-variant/30 mb-4 block">history</span>
                <p className="text-on-surface-variant font-body-lg">No donations yet. Schedule your first one!</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-px bg-outline-variant/30 hidden md:block" />
                <div className="space-y-6">
                  {currentHistory.map((item, idx) => {
                    const typeStyle = DONATION_TYPES[item.type] || DONATION_TYPES["Whole Blood"];
                    return (
                      <div key={item.id} className="relative flex flex-col md:flex-row gap-4 md:pl-14 animate-fadeIn" style={{ animationDelay: `${idx * 80}ms` }}>
                        <div className={`hidden md:flex absolute left-0 w-10 h-10 rounded-full items-center justify-center z-10 shadow-sm ${typeStyle.color}`}>
                          <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>{typeStyle.icon}</span>
                        </div>
                        <div className="flex-1 bg-surface-container-lowest rounded-xl p-5 border border-outline-variant/20 hover:border-primary/30 transition-colors group">
                          <div className="flex flex-col sm:flex-row sm:items-start gap-3">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${typeStyle.color}`}>{item.type}</span>
                                <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                                  item.status === "Completed" ? "bg-secondary/10 text-secondary" : "bg-surface-container-highest text-on-surface-variant"
                                }`}>{item.status}</span>
                              </div>
                              <p className="font-headline-sm text-on-surface font-bold">{item.hospital}</p>
                              <p className="text-sm text-on-surface-variant mt-0.5">{item.date}</p>
                            </div>
                            <div className="flex items-center gap-1 bg-secondary/10 text-secondary px-3 py-1.5 rounded-full self-start">
                              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                              <span className="font-label-md text-[11px] font-bold">{item.impact}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Badges Tab */}
        {activeTab === "badges" && (
          <div className="p-6 space-y-8">
            <div>
              <h3 className="font-headline-sm text-on-surface mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
                Earned Badges
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {earnedBadges.map(badge => (
                  <div key={badge.id}
                    className="flex flex-col items-center gap-2 p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/20 hover:border-primary/30 hover:shadow-md transition-all group bento-card">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform ${badge.color}`}>
                      <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>{badge.icon}</span>
                    </div>
                    <p className="font-label-md text-label-md text-on-surface text-center leading-tight">{badge.label}</p>
                    <p className="text-[10px] text-on-surface-variant text-center leading-tight">{badge.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-headline-sm text-on-surface-variant mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-on-surface-variant">lock</span>
                Locked — Keep Donating!
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {lockedBadges.map(badge => (
                  <div key={badge.id} className="flex flex-col items-center gap-2 p-4 bg-surface-container-high rounded-xl border border-outline-variant/10 opacity-50">
                    <div className="w-14 h-14 rounded-2xl bg-surface-container-highest flex items-center justify-center relative">
                      <span className="material-symbols-outlined text-3xl text-on-surface-variant/40">{badge.icon}</span>
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-surface-container-highest rounded-full flex items-center justify-center border border-outline-variant/30">
                        <span className="material-symbols-outlined text-[12px] text-on-surface-variant">lock</span>
                      </div>
                    </div>
                    <p className="font-label-md text-label-md text-on-surface-variant text-center leading-tight">{badge.label}</p>
                    <p className="text-[10px] text-on-surface-variant/60 text-center leading-tight">{badge.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Leaderboard Tab */}
        {activeTab === "leaderboard" && (
          <div className="p-6 animate-fadeIn">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-on-surface">Regional Top Donors</h3>
                <p className="text-xs text-on-surface-variant">{currentUser.location?.city || "Austin, TX"} · This Month</p>
              </div>
              <span className="text-xs text-amber-600 font-bold bg-amber-50 px-2 py-1 rounded-full">+200 pts per donation</span>
            </div>
            {currentLeaderboard ? (
              <LeaderboardCard donors={currentLeaderboard} currentUserName={currentUser.name} />
            ) : (
              <p className="text-center text-on-surface-variant py-8">Leaderboard data unavailable.</p>
            )}
          </div>
        )}

        {/* Impact Tab */}
        {activeTab === "impact" && (
          <div className="p-6 animate-fadeIn">
            <h3 className="font-bold text-on-surface mb-4">Proof of Impact</h3>
            <p className="text-sm text-on-surface-variant mb-6">See exactly where your donated units were utilized.</p>
            {currentUser.proofOfImpact && currentUser.proofOfImpact.length > 0 ? (
              <div className="space-y-4">
                {currentUser.proofOfImpact.map((entry, idx) => (
                  <div key={idx} className="flex gap-4 p-4 bg-surface-container-lowest rounded-xl border border-outline-variant/20 animate-fadeIn" style={{ animationDelay: `${idx * 80}ms` }}>
                    <div className="w-10 h-10 rounded-full bg-secondary/10 text-secondary flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
                    </div>
                    <div>
                      <p className="font-bold text-sm text-on-surface">{entry.status}</p>
                      <p className="text-xs text-on-surface-variant">Patient {entry.patientId} at {entry.hospital}</p>
                      <p className="text-[10px] text-on-surface-variant/60 mt-0.5">{entry.date}</p>
                    </div>
                    <div className="ml-auto flex-shrink-0">
                      <span className="text-[10px] bg-secondary/10 text-secondary px-2 py-0.5 rounded-full font-bold">Verified</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-on-surface-variant">
                <span className="material-symbols-outlined text-5xl mb-3 block opacity-30">analytics</span>
                <p className="text-sm">Impact tracking available after your next donation is utilized.</p>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
