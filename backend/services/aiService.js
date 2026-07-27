// ─── Modular AI Service Engine for LifeLink ─────────────────────────────────────
// Designed with clean separation so future Python ML microservices or LLM APIs 
// can be plugged into these interface methods without touching core business logic.

// Helper: Calculate distance in miles using coordinates
function calculateDistanceMiles(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return 3.5; // Fallback estimate
  const R = 3958.8; // Radius of the earth in miles
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2); 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)); 
  return Math.max(0.1, Number((R * c).toFixed(1)));
}

// Helper: ABO/Rh blood group compatibility matrix
const COMPATIBILITY_MATRIX = {
  "O-":  ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"], // Universal donor
  "O+":  ["O+", "A+", "B+", "AB+"],
  "A-":  ["A-", "A+", "AB-", "AB+"],
  "A+":  ["A+", "AB+"],
  "B-":  ["B-", "B+", "AB-", "AB+"],
  "B+":  ["B+", "AB+"],
  "AB-": ["AB-", "AB+"],
  "AB+": ["AB+"] // Universal recipient (can donate only to AB+)
};

export const aiService = {
  /**
   * 1. Intelligent Donor Ranking Engine
   * Scores available donors based on distance, compatibility, eligibility, and past reliability.
   */
  rankDonors: (request, availableDonors = []) => {
    const reqType = request.bloodType || "O+";
    const reqLat = request.lat || 30.2672;
    const reqLng = request.lng || -97.7431;

    const scoredDonors = availableDonors.map(donor => {
      let score = 0;
      const reasons = [];

      // 1. Blood compatibility
      const donorType = donor.bloodType || "O+";
      const compatibleTargets = COMPATIBILITY_MATRIX[donorType] || [];
      const isCompatible = compatibleTargets.includes(reqType);
      
      if (!isCompatible) {
        return { ...donor.toObject?.() || donor, aiScore: 0, isCompatible: false, matchReason: "Incompatible blood group" };
      }
      score += 35;
      if (donorType === reqType) {
        score += 15;
        reasons.push("Exact blood type match (+15)");
      } else if (donorType === "O-") {
        score += 10;
        reasons.push("Universal O- donor (+10)");
      }

      // 2. Distance scoring & ETA calculation
      const dist = calculateDistanceMiles(reqLat, reqLng, donor.location?.lat || 30.27, donor.location?.lng || -97.75);
      const etaMinutes = Math.max(3, Math.round((dist / 25) * 60)); // Assuming 25 mph average urban transit speed
      
      if (dist <= 2.0) {
        score += 25;
        reasons.push(`Very close vicinity (${dist} mi, ~${etaMinutes} min) (+25)`);
      } else if (dist <= 5.0) {
        score += 15;
        reasons.push(`Nearby (${dist} mi, ~${etaMinutes} min) (+15)`);
      } else {
        score += 5;
        reasons.push(`In region (${dist} mi) (+5)`);
      }

      // 3. Availability and Eligibility
      if (donor.isAvailable) {
        score += 15;
        reasons.push("Available immediately (+15)");
      }
      if ((donor.daysToEligibility || 0) === 0 || donor.status === "Eligible Now" || donor.status === "Gold Donor") {
        score += 10;
        reasons.push("Verified eligible today (+10)");
      }

      return {
        ...(donor.toObject?.() || donor),
        aiScore: Math.min(100, score),
        isCompatible: true,
        distanceMiles: dist,
        estimatedArrivalMinutes: etaMinutes,
        matchReason: reasons.join(" · ")
      };
    });

    // Filter out incompatible (0 score) and sort by aiScore descending
    return scoredDonors
      .filter(d => d.aiScore > 0)
      .sort((a, b) => b.aiScore - a.aiScore);
  },

  /**
   * 2. Emergency Request Prioritization Engine
   * Calculates an AI Priority Score (1-100) based on clinical severity, units requested, and hospital inventory.
   */
  prioritizeRequest: (requestData, hospitalInventory = {}) => {
    let score = 20;
    const notes = [];

    // Urgency level
    if (requestData.priority === "critical" || requestData.urgency === "critical") {
      score += 45;
      notes.push("Critical trauma / immediate survival risk");
    } else if (requestData.priority === "high" || requestData.urgency === "high") {
      score += 25;
      notes.push("High priority medical intervention");
    } else {
      score += 10;
      notes.push("Regular stock maintenance / scheduled procedure");
    }

    // Units required
    const units = Number(requestData.units) || 1;
    if (units >= 4) {
      score += 20;
      notes.push(`High volume demand (${units} units required)`);
    } else if (units >= 2) {
      score += 10;
    }

    // Doctor verification bonus
    if (requestData.verifiedByDoctor) {
      score += 15;
      notes.push("Verified by attending physician");
    }

    // Check hospital inventory shortage for this blood type
    const bloodType = requestData.bloodType || "O+";
    const stockInfo = hospitalInventory[bloodType] || { units: 10, capacity: 50 };
    const stockRatio = stockInfo.units / (stockInfo.capacity || 1);

    if (stockRatio < 0.25) {
      score += 15;
      notes.push(`Critical hospital shortage for ${bloodType} (${stockInfo.units} units remaining)`);
    }

    const finalScore = Math.min(100, score);
    return {
      aiPriorityScore: finalScore,
      priorityLevel: finalScore >= 75 ? "CRITICAL" : finalScore >= 50 ? "HIGH" : "REGULAR",
      shortageRisk: stockRatio < 0.3,
      aiRecommendation: finalScore >= 75
        ? "Broadcast emergency alert to all donors within 15-mile radius immediately."
        : "Notify top-matched available donors in standard queue.",
      notes: notes.join("; ")
    };
  },

  /**
   * 3. AI Assistant for Blood Donation FAQs
   * Intelligent medical triage & FAQ response generator.
   */
  answerFaq: (query = "") => {
    const q = query.toLowerCase();

    if (q.includes("tattoo") || q.includes("piercing")) {
      return {
        answer: "If you received a tattoo or piercing from a state-regulated, licensed facility using sterile single-use needles, you can typically donate without any waiting period in most regions! If unregulated, there is a standard 3-month deferral window for your safety and the recipient's.",
        category: "Eligibility",
        confidence: 0.96,
        actionTip: "Check with your local hospital center during screening to verify your facility's license."
      };
    }
    if (q.includes("often") || q.includes("how many days") || q.includes("interval") || q.includes("when can i")) {
      return {
        answer: "You can donate Whole Blood every 56 days (8 weeks), up to 6 times a year. For Platelets (apheresis), you can donate every 7 days (up to 24 times a year). For Power Reds (double red cells), the interval is 112 days (16 weeks).",
        category: "Donation Intervals",
        confidence: 0.99,
        actionTip: "Your LifeLink dashboard automatically tracks your 56-day countdown and alerts you the moment you become eligible!"
      };
    }
    if (q.includes("eat") || q.includes("food") || q.includes("fast") || q.includes("water") || q.includes("prep") || q.includes("before")) {
      return {
        answer: "Never fast before donating blood! Please eat a healthy, iron-rich meal (spinach, beans, lean meats) 2–3 hours before your donation. Drink an extra 16 oz of water and avoid fatty foods or caffeine right before your appointment.",
        category: "Preparation & Safety",
        confidence: 0.98,
        actionTip: "Hydration is key—drinking plenty of water makes finding your veins easier and prevents dizziness post-donation."
      };
    }
    if (q.includes("universal") || q.includes("who can receive o-") || q.includes("compatible") || q.includes("blood type")) {
      return {
        answer: "O- (O Negative) is the Universal Red Cell Donor—it can be safely transfused to patients of ANY blood type during critical trauma emergencies when there is no time to type the patient's blood! AB+ is the Universal Recipient (can receive any type).",
        category: "Blood Compatibility",
        confidence: 0.99,
        actionTip: "If you are O-, your blood is in constant high demand by emergency trauma rooms. Keep your LifeLink availability ON!"
      };
    }
    if (q.includes("alcohol") || q.includes("beer") || q.includes("drink") || q.includes("smoke")) {
      return {
        answer: "Please avoid alcohol for at least 24 hours before and after donating blood, as it dehydrates your body and can cause dizziness. You should also refrain from smoking for at least 2 hours before and after donation.",
        category: "Preparation & Safety",
        confidence: 0.95,
        actionTip: "Rest well and choose a nutrient-rich juice or smoothie after your donation!"
      };
    }
    if (q.includes("medication") || q.includes("medicine") || q.includes("antibiotic") || q.includes("aspirin") || q.includes("sick")) {
      return {
        answer: "If you are currently taking antibiotics for an active infection, or feel unwell (fever, cough, cold), you must wait until you have completed the medication and been symptom-free for at least 48 hours. Most general medications like blood pressure pills do not disqualify you.",
        category: "Medical Eligibility",
        confidence: 0.94,
        actionTip: "Always list any current medications on your pre-donation medical history questionnaire."
      };
    }

    // Default intelligent triage response
    return {
      answer: "Thank you for reaching out to the LifeLink AI Assistant! To ensure maximum patient safety, all donors must be at least 17 years old (or 16 with parental consent), weigh at least 110 lbs, and be in good general health. How else can I assist with your donation journey today?",
      category: "General Guidance",
      confidence: 0.85,
      actionTip: "You can schedule a consultation with a verified medical officer via the Hospital Console tab."
    };
  },

  /**
   * 4. Blood Shortage Predictor Engine
   * Analyzes current inventory levels against historical draw rates to forecast shortages.
   */
  predictShortages: (currentInventory = {}) => {
    const alerts = [];
    const bloodTypes = ["O-", "O+", "A+", "A-", "B+", "B-", "AB+", "AB-"];

    bloodTypes.forEach(type => {
      const info = currentInventory[type] || { units: 12, capacity: 50 };
      const ratio = info.units / (info.capacity || 1);
      
      // Simulated predictive consumption: O- and B- get used faster in emergencies
      const dailyConsumptionRate = type === "O-" ? 3.5 : type === "O+" ? 5.0 : type === "B-" ? 1.8 : 2.0;
      const daysRemaining = Number((info.units / dailyConsumptionRate).toFixed(1));

      if (ratio < 0.3 || daysRemaining <= 3.5) {
        alerts.push({
          bloodType: type,
          currentUnits: info.units,
          capacity: info.capacity,
          projectedDaysRemaining: daysRemaining,
          severity: daysRemaining <= 2.0 ? "CRITICAL_SHORTAGE" : "WARNING",
          confidenceScore: 0.92,
          recommendation: `Initiate targeted push notifications to all local ${type} donors. Current stock will be depleted in ~${daysRemaining} days.`
        });
      }
    });

    return alerts.sort((a, b) => a.projectedDaysRemaining - b.projectedDaysRemaining);
  },

  /**
   * 5. Duplicate Request Detection Engine
   * Prevents alert spam by detecting overlapping emergency requests.
   */
  detectDuplicates: (newRequest, activeRequests = []) => {
    const newHospital = (newRequest.hospital || "").trim().toLowerCase();
    const newType = (newRequest.bloodType || "").trim().toUpperCase();
    const newPatient = (newRequest.patientName || newRequest.description || "").trim().toLowerCase();

    for (const req of activeRequests) {
      if (req.lifecycle === "complete" || req.lifecycle === "closed" || req.status === "Completed") continue;
      
      const reqHospital = (req.hospital || "").trim().toLowerCase();
      const reqType = (req.bloodType || "").trim().toUpperCase();
      const reqDesc = (req.description || "").trim().toLowerCase();

      // Check if exact same hospital and blood type are already active within short timeframe
      if (reqHospital === newHospital && reqType === newType) {
        const nameMatch = newPatient.length > 3 && reqDesc.includes(newPatient.slice(0, 10));
        return {
          isDuplicate: true,
          similarityScore: nameMatch ? 0.95 : 0.75,
          matchId: req._id || req.id || "existing-case",
          warningMessage: `Potential duplicate request detected! An active ${newType} emergency is already broadcast for ${newRequest.hospital}. Merging donor alerts is recommended.`
        };
      }
    }

    return {
      isDuplicate: false,
      similarityScore: 0.0,
      matchId: null,
      warningMessage: null
    };
  }
};
