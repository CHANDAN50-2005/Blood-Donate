import React, { useState } from "react";

function ModalWrapper({ isOpen, onClose, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="bg-white rounded-xl shadow-2xl border border-outline-variant/30 max-w-md w-full p-8 relative z-10 animate-scaleUp overflow-y-auto max-h-[90vh]">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high w-8 h-8 rounded-full flex items-center justify-center transition-colors"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>
        {children}
      </div>
    </div>
  );
}

// 1. Schedule Donation Modal
export function ScheduleDonationModal({ isOpen, onClose, onSchedule, requests }) {
  const [hospital, setHospital] = useState("");
  const [date, setDate]         = useState("");
  const [time, setTime]         = useState("");
  const [type, setType]         = useState("Whole Blood");

  const centers = [
    "City Hospital", "Regional Blood Bank", "City Medical Center",
    "Red Cross Center", "Pediatric Unit", "St. Mary's General Hospital"
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!hospital || !date || !time) return;
    onSchedule({ hospital, date, time, type });
    onClose();
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose}>
      <h3 className="font-headline-md text-headline-md text-on-surface mb-4">Schedule Donation</h3>
      <p className="text-on-surface-variant text-sm mb-6">
        Select your preferred center, date, and type to secure your booking.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-xs text-on-surface-variant uppercase">Donation Center</label>
          <select value={hospital} onChange={e => setHospital(e.target.value)} required
            className="w-full bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-DEFAULT p-3 outline-none text-sm">
            <option value="">Select Center...</option>
            {centers.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-xs text-on-surface-variant uppercase">Preferred Date</label>
          <input type="date" value={date} onChange={e => setDate(e.target.value)} required
            min={new Date().toISOString().split("T")[0]}
            className="w-full bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-DEFAULT p-3 outline-none text-sm" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-xs text-on-surface-variant uppercase">Time Slot</label>
          <select value={time} onChange={e => setTime(e.target.value)} required
            className="w-full bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-DEFAULT p-3 outline-none text-sm">
            <option value="">Select Time...</option>
            <option value="09:00 AM">09:00 AM – 11:00 AM</option>
            <option value="11:30 AM">11:30 AM – 01:30 PM</option>
            <option value="02:00 PM">02:00 PM – 04:00 PM</option>
            <option value="04:30 PM">04:30 PM – 06:30 PM</option>
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-xs text-on-surface-variant uppercase">Donation Type</label>
          <div className="grid grid-cols-3 gap-2">
            {["Whole Blood", "Power Red", "Platelets"].map(t => (
              <button key={t} type="button" onClick={() => setType(t)}
                className={`py-2 px-1 text-xs font-semibold rounded-lg border text-center transition-all ${
                  type === t ? "bg-primary border-primary text-white shadow-md" : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                }`}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <button type="submit"
          className="w-full py-4 mt-4 bg-primary text-white font-bold rounded-lg hover:scale-[1.02] active:scale-98 transition-transform shadow-lg shadow-primary/20">
          Confirm Schedule
        </button>
      </form>
    </ModalWrapper>
  );
}

// 2. Donate Confirmation Modal
export function DonateConfirmationModal({ isOpen, onClose, onDonate, selectedRequest }) {
  const [checkedHealth, setCheckedHealth] = useState(false);
  const [checkedTravel, setCheckedTravel] = useState(false);

  if (!selectedRequest) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!checkedHealth || !checkedTravel) return;
    onDonate({ hospital: selectedRequest.hospital, requestId: selectedRequest.id, bloodType: selectedRequest.bloodType });
    setCheckedHealth(false);
    setCheckedTravel(false);
    onClose();
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose}>
      <div className="text-center mb-6">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4 text-primary animate-pulse-urgent">
          <span className="material-symbols-outlined text-3xl font-bold">favorite</span>
        </div>
        <h3 className="font-headline-md text-headline-md text-on-surface mb-2">Respond to Emergency Call</h3>
        <p className="text-on-surface-variant text-sm">
          You are volunteering to donate blood at <span className="font-bold text-on-surface">{selectedRequest.hospital}</span> for patient requiring{" "}
          <span className="font-bold text-primary">{selectedRequest.bloodType}</span> blood.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-surface-container-low p-4 rounded-lg space-y-4">
          <div className="flex gap-3">
            <input type="checkbox" id="health_check" checked={checkedHealth}
              onChange={e => setCheckedHealth(e.target.checked)} required
              className="mt-1 rounded text-primary focus:ring-primary border-outline-variant" />
            <label htmlFor="health_check" className="text-xs text-on-surface-variant leading-relaxed cursor-pointer select-none">
              I certify that I am feeling fully well today, have no symptoms of fever or cold, and am fit to donate.
            </label>
          </div>
          <div className="flex gap-3">
            <input type="checkbox" id="travel_check" checked={checkedTravel}
              onChange={e => setCheckedTravel(e.target.checked)} required
              className="mt-1 rounded text-primary focus:ring-primary border-outline-variant" />
            <label htmlFor="travel_check" className="text-xs text-on-surface-variant leading-relaxed cursor-pointer select-none">
              I have not traveled outside the country or received new piercings/tattoos in the past 12 weeks.
            </label>
          </div>
        </div>
        <button type="submit" disabled={!checkedHealth || !checkedTravel}
          className={`w-full py-4 text-white font-bold rounded-lg shadow-lg transition-all ${
            checkedHealth && checkedTravel
              ? "bg-primary hover:scale-[1.02] active:scale-98 cursor-pointer shadow-primary/20"
              : "bg-surface-container-highest text-on-surface-variant cursor-not-allowed"
          }`}>
          I am Eligible, Let's Donate!
        </button>
      </form>
    </ModalWrapper>
  );
}

// 3. Eligibility Quiz Modal
export function EligibilityQuizModal({ isOpen, onClose }) {
  const [step, setStep]       = useState(1);
  const [answers, setAnswers] = useState({ feelingWell: null, recentDonation: null, antibiotics: null });

  const handleAnswer = (key, value) => {
    setAnswers({ ...answers, [key]: value });
    setStep(step + 1);
  };

  const handleReset = () => {
    setAnswers({ feelingWell: null, recentDonation: null, antibiotics: null });
    setStep(1);
  };

  const isEligible = answers.feelingWell === true && answers.recentDonation === false && answers.antibiotics === false;

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose}>
      <h3 className="font-headline-md text-headline-md text-on-surface mb-4">Eligibility Check</h3>
      {step === 1 && (
        <div className="space-y-6">
          <p className="text-on-surface font-body-lg">Are you feeling healthy, active, and fully well today?</p>
          <div className="flex gap-4">
            <button onClick={() => handleAnswer("feelingWell", true)} className="flex-1 py-3 bg-secondary text-white font-semibold rounded-lg hover:scale-105 transition-transform">Yes</button>
            <button onClick={() => handleAnswer("feelingWell", false)} className="flex-1 py-3 bg-error text-white font-semibold rounded-lg hover:scale-105 transition-transform">No</button>
          </div>
        </div>
      )}
      {step === 2 && (
        <div className="space-y-6">
          <p className="text-on-surface font-body-lg">Have you donated whole blood in the last 8 weeks (56 days)?</p>
          <div className="flex gap-4">
            <button onClick={() => handleAnswer("recentDonation", true)} className="flex-1 py-3 bg-secondary text-white font-semibold rounded-lg hover:scale-105 transition-transform">Yes</button>
            <button onClick={() => handleAnswer("recentDonation", false)} className="flex-1 py-3 bg-error text-white font-semibold rounded-lg hover:scale-105 transition-transform">No</button>
          </div>
        </div>
      )}
      {step === 3 && (
        <div className="space-y-6">
          <p className="text-on-surface font-body-lg">Are you currently taking antibiotics or recovering from an active infection?</p>
          <div className="flex gap-4">
            <button onClick={() => handleAnswer("antibiotics", true)} className="flex-1 py-3 bg-secondary text-white font-semibold rounded-lg hover:scale-105 transition-transform">Yes</button>
            <button onClick={() => handleAnswer("antibiotics", false)} className="flex-1 py-3 bg-error text-white font-semibold rounded-lg hover:scale-105 transition-transform">No</button>
          </div>
        </div>
      )}
      {step > 3 && (
        <div className="text-center space-y-6">
          {isEligible ? (
            <>
              <span className="material-symbols-outlined text-[64px] text-secondary block mx-auto animate-bounce" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              <h4 className="font-bold text-xl text-secondary">You are Eligible!</h4>
              <p className="text-on-surface-variant text-sm leading-relaxed">Fantastic news! You meet the primary safety requirements. Go ahead and schedule your next donation at any local center.</p>
            </>
          ) : (
            <>
              <span className="material-symbols-outlined text-[64px] text-error block mx-auto" style={{ fontVariationSettings: "'FILL' 1" }}>cancel</span>
              <h4 className="font-bold text-xl text-error">Not Eligible Yet</h4>
              <p className="text-on-surface-variant text-sm leading-relaxed">For patient safety, you cannot donate right now. Reasons may include: feeling unwell today, having donated recently, or recovering from infection. Check back later!</p>
            </>
          )}
          <div className="flex gap-4 pt-4">
            <button onClick={handleReset} className="flex-1 py-3 bg-surface-container-high text-on-surface font-semibold rounded-lg border border-outline-variant/30 hover:bg-surface-container-highest transition-colors">Restart</button>
            <button onClick={onClose} className="flex-1 py-3 bg-primary text-white font-semibold rounded-lg hover:scale-102 transition-transform">Close</button>
          </div>
        </div>
      )}
    </ModalWrapper>
  );
}

// 4. Camp Registration Modal
export function CampRegistrationModal({ isOpen, onClose, camp, onRegister }) {
  const [selectedSlot, setSelectedSlot] = useState("");
  const [name, setName]                 = useState("");
  const [phone, setPhone]               = useState("");

  if (!camp) return null;

  const slots = ["09:00 AM", "10:30 AM", "12:00 PM", "01:30 PM", "03:00 PM"];
  const slotsRemaining = camp.slotsTotal - camp.slotsBooked;
  const pct = Math.round((camp.slotsBooked / camp.slotsTotal) * 100);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedSlot || !name.trim()) return;
    onRegister({ campId: camp.id, slot: selectedSlot, name, phone });
    onClose();
  };

  return (
    <ModalWrapper isOpen={isOpen} onClose={onClose}>
      <div className="flex items-start gap-4 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-secondary/10 flex items-center justify-center flex-shrink-0">
          <span className="material-symbols-outlined text-secondary text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>event</span>
        </div>
        <div>
          <h3 className="font-headline-md text-headline-md text-on-surface">{camp.name}</h3>
          <p className="text-sm text-on-surface-variant">{camp.organizer} · {camp.date}</p>
        </div>
      </div>

      {/* Capacity bar */}
      <div className="mb-6 bg-surface-container-low rounded-xl p-4">
        <div className="flex justify-between text-xs font-bold mb-2">
          <span className="text-on-surface-variant">{camp.slotsBooked} registered</span>
          <span className={slotsRemaining < 20 ? "text-error" : "text-secondary"}>{slotsRemaining} slots left</span>
        </div>
        <div className="h-2 bg-surface-container-high rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-secondary to-primary rounded-full transition-all duration-1000" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-xs text-on-surface-variant uppercase">Your Full Name</label>
          <input type="text" value={name} onChange={e => setName(e.target.value)} required placeholder="Enter your name..."
            className="w-full bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-DEFAULT p-3 outline-none text-sm" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-xs text-on-surface-variant uppercase">Phone (optional)</label>
          <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1 (555) 000-0000"
            className="w-full bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-DEFAULT p-3 outline-none text-sm" />
        </div>
        <div className="flex flex-col gap-2">
          <label className="font-semibold text-xs text-on-surface-variant uppercase">Preferred Time Slot</label>
          <div className="grid grid-cols-3 gap-2">
            {slots.map(s => (
              <button key={s} type="button" onClick={() => setSelectedSlot(s)}
                className={`py-2 text-xs font-semibold rounded-lg border text-center transition-all ${
                  selectedSlot === s ? "bg-secondary border-secondary text-white shadow-md" : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                }`}>
                {s}
              </button>
            ))}
          </div>
        </div>
        <button type="submit"
          className="w-full py-4 mt-2 bg-gradient-to-r from-secondary to-secondary/80 text-white font-bold rounded-lg hover:scale-[1.02] transition-transform shadow-lg">
          ✅ Confirm Registration
        </button>
      </form>
    </ModalWrapper>
  );
}
