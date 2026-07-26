import React, { useState } from "react";

export default function RequestFlow({ user, onSubmitRequest, setActiveView }) {
  const [step, setStep]           = useState(1);
  const [isMatching, setIsMatching] = useState(false);
  const [matchCount, setMatchCount] = useState(0);
  const [formData, setFormData]   = useState({
    patientName: "",
    reason:      "",
    bloodType:   "",
    component:   "Whole Blood",
    units:       1,
    hospital:    "",
    urgency:     "regular",
    radius:      10,
    caseId:      ""
  });

  const hospitals = [
    "City Hospital", "Regional Blood Bank", "City Medical Center",
    "Red Cross Center", "Pediatric Unit", "St. Mary's General Hospital"
  ];

  const handleNext = () => {
    if (step === 1 && (!formData.patientName.trim() || !formData.reason.trim())) {
      alert("Please enter patient name and reason before proceeding.");
      return;
    }
    if (step === 2 && (!formData.bloodType || !formData.hospital)) {
      alert("Please select blood type and hospital center.");
      return;
    }
    setStep(step + 1);
  };

  const handleBack = () => setStep(step - 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Simulate matching animation
    setIsMatching(true);
    let count = 0;
    const interval = setInterval(() => {
      count++;
      setMatchCount(count);
      if (count >= 3) {
        clearInterval(interval);
        setTimeout(() => {
          const newRequest = {
            id:          `req-${Date.now()}`,
            hospital:    formData.hospital,
            distance:    `${(Math.random() * 4 + 0.5).toFixed(1)} miles away`,
            bloodType:   formData.bloodType,
            component:   formData.component,
            units:       Number(formData.units),
            priority:    formData.urgency,
            description: `Emergency request for ${formData.patientName}. Reason: ${formData.reason}`,
            impact:      formData.urgency === "critical" ? "Saves 3 Lives" : "Community Hero",
            patientCaseId: formData.caseId || `REQ-${Math.floor(Math.random() * 9000 + 1000)}`,
            radius:      formData.radius,
            lifecycle:   "posted",
            matchedDonors: count,
          };
          onSubmitRequest(newRequest);
          setIsMatching(false);
          setActiveView("home");
        }, 1000);
      }
    }, 700);
  };

  // Matching animation screen
  if (isMatching) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center animate-fadeIn">
        <div className="relative w-32 h-32 mb-8">
          <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
          <div className="absolute inset-4 rounded-full bg-primary/20 animate-ping" style={{ animationDelay: "0.3s" }} />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-xl">
              <span className="material-symbols-outlined text-primary text-3xl animate-pulse-urgent" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
            </div>
          </div>
        </div>
        <h2 className="font-headline-md text-headline-md text-on-surface mb-3">Matching Nearby Donors…</h2>
        <p className="text-on-surface-variant mb-6">Scanning {formData.radius} mi radius for eligible {formData.bloodType} donors</p>
        {matchCount > 0 && (
          <div className="bg-secondary/10 border border-secondary/20 text-secondary font-bold px-6 py-3 rounded-full animate-notifPop">
            ✅ {matchCount} donor{matchCount !== 1 ? "s" : ""} found and notified!
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="pt-8 pb-12 px-container-padding-mobile md:px-container-padding-desktop max-w-2xl mx-auto animate-fadeIn">
      {/* Step Indicators */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          {[
            { n: 1, label: "Patient" },
            { n: 2, label: "Details" },
            { n: 3, label: "Confirm" },
          ].map((s, idx) => (
            <React.Fragment key={s.n}>
              <div className="flex flex-col items-center cursor-pointer" onClick={() => step > s.n && setStep(s.n)}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg mb-1 transition-all ${
                  step >= s.n ? "bg-primary text-on-primary shadow-md shadow-primary/20" : "bg-surface-container-highest text-on-surface-variant"
                }`}>{s.n}</div>
                <span className={`font-label-md text-label-md ${step >= s.n ? "text-primary font-bold" : "text-on-surface-variant"}`}>{s.label}</span>
              </div>
              {idx < 2 && <div className={`progress-line ${step > s.n ? "progress-line-active" : ""}`} />}
            </React.Fragment>
          ))}
        </div>
        <div className="h-1 bg-surface-container-highest rounded-full w-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: step === 1 ? "33%" : step === 2 ? "66%" : "100%" }} />
        </div>
      </div>

      {/* Header */}
      <section className="mb-10 text-center md:text-left">
        <h2 className="font-headline-lg-mobile md:font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-3">
          {step === 1 && "Who needs assistance?"}
          {step === 2 && "Emergency Details"}
          {step === 3 && "Confirm Request"}
        </h2>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg">
          {step === 1 && "Every request is a hero's call to action. Tell us who you're helping."}
          {step === 2 && "Provide blood type, component, and urgency so donors can respond fast."}
          {step === 3 && "Verify all details before launching the community emergency alert."}
        </p>
      </section>

      {/* Form Container */}
      <div className="bg-surface-container-lowest rounded-lg p-8 vibrant-shadow border border-outline-variant/30 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
          <div className="impact-badge text-white px-4 py-1 rounded-full font-label-md text-label-md shadow-lg shadow-secondary/20 flex items-center gap-2">
            <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>volunteer_activism</span>
            Saves 3 Lives
          </div>
        </div>

        {/* Step 1: Patient */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="space-y-3">
              <label className="font-headline-md text-[16px] font-bold block text-on-surface" htmlFor="patient_name">Patient's Full Name</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant">person</span>
                <input type="text" id="patient_name" value={formData.patientName}
                  onChange={e => setFormData({ ...formData, patientName: e.target.value })}
                  placeholder="Enter patient full name..."
                  className="w-full pl-12 pr-4 py-4 bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-lg transition-all font-body-lg text-body-lg text-on-surface outline-none" />
              </div>
            </div>
            <div className="space-y-3">
              <label className="font-headline-md text-[16px] font-bold block text-on-surface" htmlFor="reason">Reason for Request</label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-4 top-6 text-on-surface-variant">emergency</span>
                <textarea id="reason" rows="4" value={formData.reason}
                  onChange={e => setFormData({ ...formData, reason: e.target.value })}
                  placeholder="Briefly describe the medical urgency..."
                  className="w-full pl-12 pr-4 py-4 bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-lg transition-all font-body-lg text-body-lg text-on-surface outline-none resize-none" />
              </div>
              <p className="text-on-tertiary-fixed-variant text-label-md font-label-md italic bg-tertiary-fixed/30 p-3 rounded-lg">
                Your transparency helps donors understand the immediate impact of their contribution.
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <div className="space-y-6">
            {/* Blood Type */}
            <div className="space-y-3">
              <label className="font-headline-md text-[16px] font-bold block text-on-surface">Required Blood Type</label>
              <div className="grid grid-cols-4 gap-2">
                {["A+","A-","B+","B-","O+","O-","AB+","AB-"].map(type => (
                  <button key={type} type="button" onClick={() => setFormData({ ...formData, bloodType: type })}
                    className={`py-3 text-sm font-bold rounded-lg border text-center transition-all ${
                      formData.bloodType === type
                        ? "bg-primary border-primary text-white shadow-md shadow-primary/20 scale-[1.03]"
                        : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                    }`}>{type}
                  </button>
                ))}
              </div>
            </div>

            {/* Component Type */}
            <div className="space-y-3">
              <label className="font-headline-md text-[16px] font-bold block text-on-surface">Blood Component</label>
              <div className="grid grid-cols-2 gap-2">
                {["Whole Blood","Platelets","Plasma","Power Red"].map(c => (
                  <button key={c} type="button" onClick={() => setFormData({ ...formData, component: c })}
                    className={`py-2.5 text-sm font-semibold rounded-lg border text-center transition-all ${
                      formData.component === c
                        ? "bg-secondary border-secondary text-white shadow-sm"
                        : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                    }`}>{c}
                  </button>
                ))}
              </div>
            </div>

            {/* Units & Hospital */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-headline-md text-[14px] font-bold block text-on-surface" htmlFor="units">Units Required</label>
                <input type="number" id="units" min="1" max="10" value={formData.units}
                  onChange={e => setFormData({ ...formData, units: e.target.value })}
                  className="w-full p-3 bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-lg font-body-lg text-body-lg text-on-surface outline-none" />
              </div>
              <div className="space-y-2">
                <label className="font-headline-md text-[14px] font-bold block text-on-surface" htmlFor="hospital">Hospital</label>
                <select id="hospital" value={formData.hospital}
                  onChange={e => setFormData({ ...formData, hospital: e.target.value })}
                  className="w-full p-3 bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-lg font-body-lg text-body-lg text-on-surface outline-none">
                  <option value="">Select...</option>
                  {hospitals.map(h => <option key={h} value={h}>{h}</option>)}
                </select>
              </div>
            </div>

            {/* Urgency */}
            <div className="space-y-3">
              <label className="font-headline-md text-[16px] font-bold block text-on-surface">Urgency Level</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "regular",  label: "Regular Need" },
                  { id: "high",     label: "High Priority" },
                  { id: "critical", label: "Critical Alert" }
                ].map(level => (
                  <button key={level.id} type="button" onClick={() => setFormData({ ...formData, urgency: level.id })}
                    className={`py-3 text-xs font-bold rounded-lg border text-center transition-all ${
                      formData.urgency === level.id
                        ? level.id === "critical" ? "bg-error border-error text-white shadow-md"
                          : level.id === "high"   ? "bg-primary border-primary text-white shadow-md"
                          :                         "bg-secondary border-secondary text-white shadow-md"
                        : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                    }`}>{level.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Proximity Radius */}
            <div className="space-y-3">
              <label className="font-headline-md text-[16px] font-bold block text-on-surface">Search Radius</label>
              <div className="grid grid-cols-3 gap-2">
                {[5, 10, 15].map(r => (
                  <button key={r} type="button" onClick={() => setFormData({ ...formData, radius: r })}
                    className={`py-3 text-sm font-bold rounded-lg border text-center transition-all ${
                      formData.radius === r
                        ? "bg-primary border-primary text-white shadow-md"
                        : "border-outline-variant text-on-surface hover:bg-surface-container-low"
                    }`}>{r} miles
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Case ID */}
            <div className="space-y-2">
              <label className="font-headline-md text-[14px] font-bold block text-on-surface" htmlFor="caseId">Patient Case ID (optional)</label>
              <input type="text" id="caseId" value={formData.caseId}
                onChange={e => setFormData({ ...formData, caseId: e.target.value })}
                placeholder="Auto-generated if blank"
                className="w-full p-3 bg-surface-container-low border-2 border-outline-variant focus:border-primary rounded-lg text-sm outline-none" />
            </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 3 && (
          <div className="space-y-4">
            {[
              { label: "Patient Name",    value: formData.patientName },
              { label: "Medical Urgency", value: formData.reason },
            ].map(f => (
              <div key={f.label} className="border-b border-outline-variant/30 pb-4">
                <span className="text-xs font-semibold uppercase text-on-surface-variant">{f.label}</span>
                <p className="font-bold text-on-surface mt-1 leading-relaxed">{f.value}</p>
              </div>
            ))}
            <div className="grid grid-cols-2 gap-4">
              <div className="border-b border-outline-variant/30 pb-4">
                <span className="text-xs font-semibold uppercase text-on-surface-variant">Blood Type</span>
                <p className="font-bold text-2xl text-primary mt-1">{formData.bloodType}</p>
              </div>
              <div className="border-b border-outline-variant/30 pb-4">
                <span className="text-xs font-semibold uppercase text-on-surface-variant">Component</span>
                <p className="font-bold text-on-surface mt-1">{formData.component}</p>
              </div>
              <div className="border-b border-outline-variant/30 pb-4">
                <span className="text-xs font-semibold uppercase text-on-surface-variant">Units</span>
                <p className="font-bold text-on-surface mt-1">{formData.units} unit{Number(formData.units) !== 1 ? "s" : ""}</p>
              </div>
              <div className="border-b border-outline-variant/30 pb-4">
                <span className="text-xs font-semibold uppercase text-on-surface-variant">Urgency</span>
                <p className="font-bold text-on-surface mt-1 uppercase">{formData.urgency}</p>
              </div>
              <div className="border-b border-outline-variant/30 pb-4">
                <span className="text-xs font-semibold uppercase text-on-surface-variant">Radius</span>
                <p className="font-bold text-on-surface mt-1">{formData.radius} miles</p>
              </div>
              <div className="border-b border-outline-variant/30 pb-4">
                <span className="text-xs font-semibold uppercase text-on-surface-variant">Hospital</span>
                <p className="font-bold text-on-surface mt-1">{formData.hospital}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Heartbeat prompt (step 1 only) */}
      {step === 1 && (
        <div className="mt-10 flex flex-col md:flex-row items-center gap-8 bg-surface-container-high/50 p-8 rounded-lg border border-outline-variant/20">
          <div className="relative w-32 h-32 flex-shrink-0">
            <div className="absolute inset-0 bg-primary-container/10 rounded-full vital-pulse-animation" />
            <div className="absolute inset-4 bg-primary-container/20 rounded-full" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-surface rounded-xl p-4 shadow-xl">
                <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>favorite</span>
              </div>
            </div>
          </div>
          <div className="text-center md:text-left">
            <h3 className="font-headline-md text-headline-md text-on-surface mb-2">The Heartbeat Effect</h3>
            <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
              When you submit this request, dozens of local community heroes will be notified instantly. We've fulfilled 94% of emergency requests within 4 hours this month.
            </p>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="mt-12 flex flex-col items-center gap-4">
        {step < 3 ? (
          <div className="flex gap-4 w-full justify-center">
            {step > 1 && (
              <button onClick={handleBack}
                className="w-1/2 md:w-auto md:min-w-[150px] bg-surface-container-high text-on-surface border border-outline-variant/30 font-headline-md text-[16px] py-4 px-6 rounded-full hover:bg-surface-container-highest transition-colors active:scale-95 flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-sm">arrow_back</span>Back
              </button>
            )}
            <button onClick={handleNext}
              className={`bg-primary-container text-on-primary-container font-headline-md text-[16px] py-4 px-8 rounded-full shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2 ${
                step > 1 ? "w-1/2 md:w-auto md:min-w-[150px]" : "w-full md:w-auto md:min-w-[240px]"
              }`}>
              Next Step <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>
        ) : (
          <div className="flex gap-4 w-full justify-center">
            <button onClick={handleBack}
              className="w-1/2 md:w-auto md:min-w-[150px] bg-surface-container-high text-on-surface border border-outline-variant/30 font-headline-md text-[16px] py-4 px-6 rounded-full hover:bg-surface-container-highest transition-colors active:scale-95 flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-sm">arrow_back</span>Back
            </button>
            <button onClick={handleSubmit}
              className="w-1/2 md:w-auto md:min-w-[200px] bg-gradient-to-r from-primary to-primary-container text-white font-headline-md text-[16px] py-4 px-8 rounded-full shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 transition-all flex items-center justify-center gap-2">
              Broadcast Alert <span className="material-symbols-outlined text-sm">campaign</span>
            </button>
          </div>
        )}
        <p className="text-on-surface-variant text-label-md font-label-md">Don't worry, you can still edit these details later.</p>
      </div>
    </div>
  );
}
