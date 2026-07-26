import React, { useState } from "react";
import LifecycleTracker from "../components/LifecycleTracker";

export default function Dashboard({ 
  user, 
  requests, 
  camps,
  setActiveView, 
  onOpenScheduleModal, 
  onOpenDonateModal, 
  onOpenEligibilityModal,
  onOpenCampModal,
}) {
  const mainRequests = requests.filter(r => r.id !== "req-4");
  const urgentFeaturedRequest = requests.find(r => r.id === "req-4");

  // Active lifecycle request (simulate en_route)
  const activeRequest = requests.find(r => r.lifecycle === "en_route" || r.lifecycle === "matched");

  const getEligibilityDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + user.daysToEligibility);
    return today.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Predictive Shortage Banner */}
      <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-3.5 animate-slideInDown">
        <span className="material-symbols-outlined text-amber-500 flex-shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>psychology</span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-amber-700">AI Shortage Forecast</p>
          <p className="text-xs text-amber-600/80 truncate">O- and B- projected critically low this holiday weekend. Consider scheduling now.</p>
        </div>
        <button onClick={onOpenScheduleModal}
          className="flex-shrink-0 text-xs bg-amber-500 text-white font-bold px-3 py-1.5 rounded-full hover:bg-amber-600 transition-colors">
          Schedule
        </button>
      </div>

      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-stack-gap">
        {/* Welcome & Eligibility Card */}
        <div className="lg:col-span-8 space-y-stack-gap">
          <div className="relative bg-surface-container-low rounded-xl p-8 overflow-hidden border border-outline-variant/20 shadow-sm">
            <div className="relative z-10 max-w-md">
              <h1 className="font-headline-lg text-headline-lg text-on-surface mb-2">
                Welcome back, {user.name.split(" ")[0]}!
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant mb-6">
                Your community is stronger because of you. You've helped save {user.livesSaved} lives this year.
              </p>
              <div className="flex flex-wrap gap-4">
                <button onClick={onOpenScheduleModal}
                  className="bg-gradient-to-r from-primary to-primary-container text-on-primary px-6 py-3 rounded-full font-label-md text-label-md shadow-md shadow-primary/20 hover:scale-105 active:scale-95 transition-transform">
                  Schedule Donation
                </button>
                <button onClick={() => setActiveView("profile")}
                  className="bg-surface-container-highest text-on-surface px-6 py-3 rounded-full font-label-md text-label-md hover:bg-surface-container-high transition-colors active:scale-95">
                  View Impact
                </button>
              </div>
            </div>
            <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-y-1/4 translate-x-1/4">
              <span className="material-symbols-outlined text-[300px]" style={{ fontVariationSettings: "'FILL' 1" }}>diversity_1</span>
            </div>
          </div>

          {/* Eligibility Progress */}
          <div className="bg-surface-container-lowest rounded-xl p-6 border border-outline-variant/30 shadow-sm shadow-primary/5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-label-md text-label-md text-on-surface-variant uppercase tracking-wider">Next Eligible Donation</h3>
              <span className="text-primary font-bold font-label-md text-label-md">
                {user.daysToEligibility > 0 ? `${user.daysToEligibility} Days Left` : "Eligible Now"}
              </span>
            </div>
            <div className="h-4 w-full bg-surface-container-high rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-primary-container rounded-full transition-all duration-1000"
                style={{ width: `${Math.max(0, Math.min(100, ((56 - user.daysToEligibility) / 56) * 100))}%` }} />
            </div>
            <p className="mt-4 font-body-md text-body-md text-on-surface-variant">
              {user.daysToEligibility > 0
                ? `You're almost ready to be a hero again! Mark ${getEligibilityDate()} on your calendar.`
                : "You are eligible to donate whole blood today! Click Schedule to make an appointment."}
            </p>
          </div>
        </div>

        {/* Featured Critical Alert Sidebar */}
        <div className="lg:col-span-4 h-full">
          {urgentFeaturedRequest ? (
            <div className="bg-white rounded-xl border-2 border-primary/20 p-6 flex flex-col h-full bento-card relative overflow-hidden transition-all hover:scale-[1.01]">
              <div className="absolute top-0 right-0 p-4">
                <span className="bg-primary text-white text-[10px] px-2 py-1 rounded-full font-bold animate-pulse-urgent uppercase">Urgent</span>
              </div>
              <div className="mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-r from-primary to-primary-container flex items-center justify-center mb-4 shadow-md shadow-primary/20">
                  <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>emergency</span>
                </div>
                <h2 className="font-headline-md text-headline-md text-primary mb-2">Critical Need: {urgentFeaturedRequest.bloodType}</h2>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{urgentFeaturedRequest.description}</p>
                {urgentFeaturedRequest.component && (
                  <span className="inline-block mt-2 text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase">
                    {urgentFeaturedRequest.component}
                  </span>
                )}
              </div>
              <div className="mt-auto space-y-4">
                <div className="bg-primary/5 rounded-lg p-4 flex items-center gap-4 border border-primary/5">
                  <span className="material-symbols-outlined text-primary">location_on</span>
                  <span className="font-label-md text-label-md text-on-surface">{urgentFeaturedRequest.distance}</span>
                </div>
                <button onClick={() => onOpenDonateModal(urgentFeaturedRequest)}
                  className="w-full bg-gradient-to-r from-primary to-primary-container text-on-primary py-4 rounded-xl font-bold hover:scale-[1.02] active:scale-98 transition-transform flex items-center justify-center gap-2 shadow-lg shadow-primary/20">
                  Respond Now
                  <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              </div>
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none"
                style={{ backgroundImage: "radial-gradient(#b7131a 2px, transparent 2px)", backgroundSize: "20px 20px" }} />
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-outline-variant/30 p-6 flex flex-col h-full items-center justify-center text-center">
              <span className="material-symbols-outlined text-secondary text-5xl mb-4">check_circle</span>
              <h2 className="font-headline-md text-headline-md text-on-surface mb-2">All Safe!</h2>
              <p className="text-on-surface-variant text-sm">No critical shortages reported at this hour.</p>
            </div>
          )}
        </div>
      </section>

      {/* Donation Lifecycle Tracker */}
      {activeRequest && (
        <section className="bg-white rounded-xl border border-outline-variant/20 shadow-sm p-6 animate-fadeIn">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-on-surface">Your Active Donation</h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                {activeRequest.hospital} · {activeRequest.bloodType} · Case {activeRequest.patientCaseId}
              </p>
            </div>
            <button
              onClick={() => onOpenDonateModal(activeRequest)}
              className="text-xs text-primary font-bold border border-primary/30 px-3 py-1.5 rounded-full hover:bg-primary/5 transition-colors"
            >
              View Details
            </button>
          </div>
          <LifecycleTracker currentState={activeRequest.lifecycle} />
        </section>
      )}

      {/* Quick Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-stack-gap">
        {[
          { icon: "volunteer_activism", label: "Lives Saved",   value: "1,284",                   sub: "Saves 3 Lives",  color: "bg-secondary-container text-on-secondary-container" },
          { icon: "group",             label: "Total Donors",   value: "45.2k",                   sub: "",               color: "bg-tertiary-fixed text-on-tertiary-fixed" },
          { icon: "local_hospital",    label: "Active Camps",   value: "18",                      sub: "",               color: "bg-primary-fixed text-on-primary-fixed" },
          { icon: "star",              label: "Vital Points",   value: user.rewardPoints?.toLocaleString() || (user.totalUnits * 200), sub: "earned", color: "bg-secondary-fixed text-on-secondary-fixed" },
        ].map((stat) => (
          <div key={stat.label}
            className="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/30 bento-card flex items-center gap-4 transition-all hover:translate-y-[-2px]">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stat.color}`}>
              <span className="material-symbols-outlined">{stat.icon}</span>
            </div>
            <div>
              <p className="font-label-md text-label-md text-on-surface-variant">{stat.label}</p>
              <p className="font-headline-md text-headline-md text-on-surface">{stat.value}</p>
            </div>
            {stat.sub && (
              <div className="ml-auto bg-secondary/10 px-2 py-1 rounded text-secondary text-[10px] font-bold uppercase">{stat.sub}</div>
            )}
          </div>
        ))}
      </section>

      {/* Main Content: Quick Actions & Nearby Requests */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Quick Actions Panel */}
        <div className="lg:col-span-4 space-y-6">
          <h2 className="font-headline-md text-headline-md text-on-surface">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-4">
            {[
              { icon: "person_search", label: "Find Donors", sub: "Search your local network", view: "search" },
              { icon: "add_alert",     label: "Request Blood", sub: "Immediate emergency broadcast", view: "request" },
            ].map(a => (
              <button key={a.view} onClick={() => setActiveView(a.view)}
                className="flex items-center gap-4 p-5 bg-white rounded-xl border border-outline-variant/30 hover:border-primary/50 transition-all hover:shadow-md group text-left">
                <div className="w-14 h-14 rounded-2xl bg-surface-container-high flex items-center justify-center group-hover:bg-primary-fixed transition-colors">
                  <span className="material-symbols-outlined text-primary text-3xl">{a.icon}</span>
                </div>
                <div>
                  <p className="font-headline-md text-[18px] text-on-surface leading-tight">{a.label}</p>
                  <p className="font-body-md text-sm text-on-surface-variant">{a.sub}</p>
                </div>
              </button>
            ))}
            <button onClick={onOpenEligibilityModal}
              className="flex items-center gap-4 p-5 bg-white rounded-xl border border-outline-variant/30 hover:border-primary/50 transition-all hover:shadow-md group text-left">
              <div className="w-14 h-14 rounded-2xl bg-surface-container-high flex items-center justify-center group-hover:bg-primary-fixed transition-colors">
                <span className="material-symbols-outlined text-primary text-3xl">fact_check</span>
              </div>
              <div>
                <p className="font-headline-md text-[18px] text-on-surface leading-tight">Check Eligibility</p>
                <p className="font-body-md text-sm text-on-surface-variant">Quick questionnaire before donation</p>
              </div>
            </button>
            <button onClick={() => setActiveView("donor-card")}
              className="flex items-center gap-4 p-5 bg-gradient-to-r from-primary/5 to-primary-container/5 rounded-xl border border-primary/20 hover:border-primary/40 transition-all hover:shadow-md group text-left">
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <span className="material-symbols-outlined text-primary text-3xl">qr_code_2</span>
              </div>
              <div>
                <p className="font-headline-md text-[18px] text-on-surface leading-tight">My Donor Card</p>
                <p className="font-body-md text-sm text-on-surface-variant">QR code for fast hospital check-in</p>
              </div>
            </button>
          </div>
        </div>

        {/* Nearby Active Requests */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">Nearby Active Requests</h2>
              <p className="font-body-md text-on-surface-variant">Helping lives in your neighborhood</p>
            </div>
            <button onClick={() => setActiveView("search")} className="text-primary font-bold font-label-md hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {mainRequests.map((req) => (
              <div key={req.id}
                className="flex flex-col md:flex-row md:items-center gap-6 p-6 bg-white rounded-xl border border-outline-variant/30 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4 min-w-[200px]">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-xl">
                    {req.bloodType}
                  </div>
                  <div>
                    <p className="font-bold text-on-surface">{req.hospital}</p>
                    <p className="text-sm text-on-surface-variant">{req.distance}</p>
                    {req.component && <p className="text-[10px] text-on-surface-variant/70">{req.component} · {req.units} unit{req.units !== 1 ? "s" : ""}</p>}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                      req.priority === "high" || req.priority === "critical"
                        ? "bg-error/10 text-error"
                        : "bg-surface-container-highest text-on-surface-variant"
                    }`}>{req.priority} Priority</span>
                    <span className="bg-secondary/10 text-secondary px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-tight">{req.impact}</span>
                    {req.matchedDonors > 0 && (
                      <span className="bg-primary/5 text-primary px-2 py-0.5 rounded text-[10px] font-bold">
                        {req.matchedDonors} matched
                      </span>
                    )}
                  </div>
                  <p className="font-body-md text-on-surface-variant text-sm leading-relaxed">{req.description}</p>
                </div>
                <button onClick={() => onOpenDonateModal(req)}
                  className="px-6 py-2.5 rounded-full border border-primary text-primary font-bold font-label-md hover:bg-primary hover:text-white transition-all active:scale-95">
                  Donate
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Blood Camps Section */}
      {camps && camps.length > 0 && (
        <section className="space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface">Upcoming Blood Drives</h2>
              <p className="text-on-surface-variant text-sm">Register for local donation camps near you</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {camps.map((camp, idx) => {
              const pct = Math.round((camp.slotsBooked / camp.slotsTotal) * 100);
              const remaining = camp.slotsTotal - camp.slotsBooked;
              return (
                <div key={camp.id}
                  className={`bg-white rounded-xl p-5 border transition-all hover:shadow-md bento-card animate-fadeIn ${
                    camp.registered ? "border-secondary/30 bg-secondary/5" : "border-outline-variant/30"
                  }`}
                  style={{ animationDelay: `${idx * 80}ms` }}>
                  {camp.registered && (
                    <div className="flex items-center gap-1.5 mb-3">
                      <span className="material-symbols-outlined text-secondary text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                      <span className="text-[10px] font-bold text-secondary uppercase">You're Registered</span>
                    </div>
                  )}
                  <h3 className="font-bold text-on-surface mb-0.5">{camp.name}</h3>
                  <p className="text-xs text-on-surface-variant mb-1">{camp.organizer}</p>
                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
                    <span className="material-symbols-outlined text-sm">calendar_today</span>
                    {camp.date} · {camp.time}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-4">
                    <span className="material-symbols-outlined text-sm">location_on</span>
                    {camp.location}
                  </div>
                  {/* Capacity bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-[10px] font-bold mb-1">
                      <span className="text-on-surface-variant">{pct}% full</span>
                      <span className={remaining < 20 ? "text-error" : "text-secondary"}>{remaining} slots left</span>
                    </div>
                    <div className="h-1.5 bg-surface-container-high rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-secondary to-primary rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  {!camp.registered && (
                    <button onClick={() => onOpenCampModal(camp)}
                      className="w-full py-2.5 bg-gradient-to-r from-secondary to-secondary/80 text-white font-bold text-sm rounded-lg hover:scale-[1.02] active:scale-95 transition-all">
                      Register Now
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
