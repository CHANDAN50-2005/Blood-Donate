// ─── Default User (Donor) ─────────────────────────────────────────────────────
const DEFAULT_USER = {
  name: "Alex Rivera",
  bloodType: "O+",
  status: "Gold Donor",
  totalUnits: 12,
  livesSaved: 36,
  daysToEligibility: 8,
  email: "alex.rivera@vitalpulse.org",
  phone: "+1 (512) 555-0199",
  avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCSxmzOFdWoRnBDu1mgF02eNv4U26ccxtnFeeY_gKMeciTgQCVev9E-FiiIHeK6GpuNTabKmusi4CvdAl-y9EpY3YrCv0Y2AejWEz0nCEzfLCqWzlOdc7bigVoGhmk4frge2nHV-p6jdtnzGtnq0EoMNWwsSM5rTCf_hj3Av_0GthwqWSZ6F2ADyHteFP7AnsPJiuKutwW7yd5V1oeX5Dv7V-oULY3kwpKdaSJMOhjnGqLHhRvUOH3UtA",
  milestoneProgress: 75,
  milestoneDonationsRemaining: 3,
  // New fields
  isAvailable: true,
  privacyMode: false,
  rewardPoints: 2400,
  donorCardId: "VPD-202-4821",
  location: { lat: 30.2672, lng: -97.7431, city: "Austin, TX" },
  proofOfImpact: [
    { date: "Jul 18, 2026", patientId: "#4821", hospital: "City Medical Center", status: "Dispatched to patient" },
    { date: "Apr 07, 2026", patientId: "#3102", hospital: "St. Mary's General Hospital", status: "Utilized in surgery" }
  ]
};

// ─── Default Requests ─────────────────────────────────────────────────────────
const DEFAULT_REQUESTS = [
  {
    id: "req-1",
    hospital: "City Hospital",
    distance: "0.8 miles away",
    bloodType: "A+",
    component: "Whole Blood",
    units: 2,
    priority: "high",
    description: "Urgent requirement for surgery. Donor needed within 4 hours.",
    impact: "Saves 3 Lives",
    patientCaseId: "CHX-2041",
    radius: 10,
    lifecycle: "matched",
    matchedDonors: 3
  },
  {
    id: "req-2",
    hospital: "Red Cross Center",
    distance: "1.5 miles away",
    bloodType: "B-",
    component: "Power Red",
    units: 1,
    priority: "regular",
    description: "Scheduled donation camp. Help us maintain our stock levels.",
    impact: "Community Hero",
    patientCaseId: "RCC-1017",
    radius: 5,
    lifecycle: "posted",
    matchedDonors: 1
  },
  {
    id: "req-3",
    hospital: "Pediatric Unit",
    distance: "3.2 miles away",
    bloodType: "O+",
    component: "Platelets",
    units: 3,
    priority: "critical",
    description: "Emergency request for neonatal ward transfusion.",
    impact: "Saves 3 Lives",
    patientCaseId: "PEU-0093",
    radius: 15,
    lifecycle: "en_route",
    matchedDonors: 2
  },
  {
    id: "req-4",
    hospital: "St. Mary's General Hospital",
    distance: "2.4 miles away",
    bloodType: "O-",
    component: "Whole Blood",
    units: 4,
    priority: "critical",
    description: "St. Mary's General Hospital is facing a severe shortage. Every minute counts for emergency patients.",
    impact: "Saves 3 Lives",
    patientCaseId: "SMG-5512",
    radius: 15,
    lifecycle: "posted",
    matchedDonors: 0
  }
];

// ─── Default History ──────────────────────────────────────────────────────────
const DEFAULT_HISTORY = [
  {
    id: "hist-1",
    hospital: "City Medical Center",
    date: "October 14, 2025",
    type: "Whole Blood",
    impact: "Saves 3 Lives",
    status: "Completed"
  },
  {
    id: "hist-2",
    hospital: "Regional Blood Bank",
    date: "July 22, 2025",
    type: "Power Red",
    impact: "Heroic Act",
    status: "Completed"
  },
  {
    id: "hist-3",
    hospital: "Community Drive",
    date: "April 05, 2025",
    type: "Whole Blood",
    impact: "Archived",
    status: "Archived"
  }
];

// ─── Default Donors ───────────────────────────────────────────────────────────
const DEFAULT_DONORS = [
  {
    id: "donor-1",
    name: "Sarah Jenkins",
    distance: "0.8 miles",
    bloodType: "B+",
    impact: "Lifesaver",
    rating: 4.8,
    isAvailable: true,
    lastDonated: "45 days ago",
    totalDonations: 8,
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB0Gg5mfpxwYjqXFYkAtrhKfa2n2j401W3ObTH-RSlz6EaDqdIDrw6zzMgTy58DkEHINkuunHMgdRvYDDVPNqgjNPUMH559jgU0ngntghkZHE4Op00A9gDfP4GvCAhaKZwRW2xkqDquFniB7dEIkgc9ccVcz26SamNtJQcU72A1XY8fFOFA7JjOBYDxN-RkAatpbTtGUqwhLFB2ydAZt2P4c4QlZUvZiIM2LscSWHnWFmzXaPa08dRpBA",
    lat: 30.271, lng: -97.749
  },
  {
    id: "donor-2",
    name: "David Chen",
    distance: "1.2 miles",
    bloodType: "O-",
    rating: 4.9,
    isAvailable: true,
    lastDonated: "62 days ago",
    totalDonations: 15,
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCwMSVA5_zaNuMWHVj1r70BdB5ecRNpkOqhrBS4BstOQZEXT0fOq0kW6IEzgtDaFL8mtBBmLZGJSQCsuDBREOPDzsVCOlX4zLtPHAIdzCg2JuQplGmPAA5R1W_plAnB3LleJBj5EJsgrt-1UXFRLu-h6B23Zke9i1qIDHsxfLPLsv22gz2Qt_nLfTiWHCTqHVm5twKWGuLPk6wZ7-mSYSZCNb4FJXp6noAZGwSudx8tL4Jpf1HlAqvqkg",
    lat: 30.262, lng: -97.733
  },
  {
    id: "donor-3",
    name: "Marcus Rivera",
    distance: "2.5 miles",
    bloodType: "A+",
    urgent: true,
    rating: 4.7,
    isAvailable: false,
    lastDonated: "12 days ago",
    totalDonations: 6,
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDG-6nSJLNAB9sDSNGvTqS5_SWi9lLBUnhIPy_R9oGeA-S6_8iNIneISwdA5Lh5cBIEV7RLdA9A0ElDp-bNIa54iJmYB72DgQDcdcL6uN4oVx4AFVKS_J2KDezLILtmV7iQqOzPTHlkKsyZXWjqGoKsOEmZCgA2gu6oXTVogT5eJw_F5kyOUJUWAvgcY9KDf-1XkqIZgqak3FMaHtK-CNNpeeU1P4zuXc5HssqBBhjLqt86qGtzXidelw",
    lat: 30.255, lng: -97.758
  },
  {
    id: "donor-4",
    name: "Elena Sofia",
    distance: "3.1 miles",
    bloodType: "AB-",
    verified: true,
    rating: 5.0,
    isAvailable: true,
    lastDonated: "78 days ago",
    totalDonations: 22,
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDBAXSnpyMtuc91gogzIaIPUcs_y-MOuz4dLEzQfgISTjU4WWiKRQdt9NRhfa7Qslmtr0r-zj9mm0U2v6JfARfw2tX1eLuR0OtH9P5Sfun918yW6iGYdZidVk3Y84a4h6JkwOUcqBI4P724EJALJUqrrzIw1EgPnoDAZjrbaHmuAuNObHC5DGJn5m20cR8SHnnUQoh1BHwq18ZlHrZpYogLjAD-O72Ooy81tcqOqTpNBaCiUoR-EsR6uw",
    lat: 30.278, lng: -97.722
  }
];

// ─── Hospital Data ────────────────────────────────────────────────────────────
const DEFAULT_HOSPITAL = {
  name: "City Medical Center",
  licenseId: "TX-MED-20219",
  verified: true,
  adminName: "Dr. Priya Sharma",
  email: "bloodbank@citymedical.org",
  phone: "+1 (512) 555-1200",
  address: "1200 West 38th St, Austin, TX 78705",
  lat: 30.2849, lng: -97.7341,
  inventory: {
    "O-":  { units: 4,  capacity: 20 },
    "O+":  { units: 12, capacity: 30 },
    "A+":  { units: 18, capacity: 25 },
    "A-":  { units: 6,  capacity: 15 },
    "B+":  { units: 9,  capacity: 20 },
    "B-":  { units: 2,  capacity: 10 },
    "AB+": { units: 7,  capacity: 15 },
    "AB-": { units: 1,  capacity: 8  }
  },
  staff: [
    { id: "staff-1", name: "Dr. Priya Sharma",   role: "Blood Bank Director",   status: "active" },
    { id: "staff-2", name: "Nurse Clara Adams",   role: "Emergency Room Nurse",  status: "active" },
    { id: "staff-3", name: "James Patel",         role: "Blood Bank Manager",    status: "active" },
    { id: "staff-4", name: "Dr. Leon Watts",      role: "Hematology Consultant", status: "on_leave" }
  ],
  activeRequests: [
    { id: "hreq-1", bloodType: "O-", component: "Whole Blood", units: 4, urgency: "critical", caseId: "CMC-7821", lifecycle: "matched", matchedCount: 2, postedAt: "14 min ago" },
    { id: "hreq-2", bloodType: "A+", component: "Platelets",   units: 2, urgency: "high",     caseId: "CMC-6654", lifecycle: "posted",  matchedCount: 0, postedAt: "41 min ago" },
    { id: "hreq-3", bloodType: "B+", component: "Plasma",      units: 1, urgency: "regular",  caseId: "CMC-4401", lifecycle: "arrived", matchedCount: 1, postedAt: "2 hrs ago"  }
  ]
};

// ─── Admin / Regional Coordinator Data ────────────────────────────────────────
const DEFAULT_ADMIN_DATA = {
  name: "Coordinator Raj Mehta",
  region: "Central Texas",
  email: "coordinator@vitalpulse.org",
  pendingApprovals: [
    {
      id: "appr-1",
      hospitalName: "Sunrise Medical Center",
      licenseId: "TX-MED-20441",
      submittedAt: "Jul 21, 2026",
      contact: "admin@sunrisemedical.org",
      status: "pending"
    },
    {
      id: "appr-2",
      hospitalName: "Lakeside Children's Hospital",
      licenseId: "TX-MED-20389",
      submittedAt: "Jul 20, 2026",
      contact: "staff@lakesidekids.org",
      status: "pending"
    },
    {
      id: "appr-3",
      hospitalName: "North Austin Clinic",
      licenseId: "TX-MED-20512",
      submittedAt: "Jul 19, 2026",
      contact: "records@northaustinclinic.com",
      status: "pending"
    }
  ],
  flaggedItems: [
    { id: "flag-1", type: "Suspicious Request", description: "Duplicate request submitted from same IP within 10 min", severity: "high",   reportedAt: "2 hrs ago" },
    { id: "flag-2", type: "Unverified Donor",   description: "Donor account created with disposable email address",  severity: "medium", reportedAt: "5 hrs ago" },
    { id: "flag-3", type: "Fake Hospital",      description: "'Mega Health Center' not found in state registry",    severity: "high",   reportedAt: "1 day ago" }
  ],
  analytics: {
    monthlyDonations:  [420, 380, 510, 470, 600, 540, 680, 720, 810, 760, 850, 920],
    bloodTypeBreakdown: { "O+": 34, "A+": 28, "B+": 15, "O-": 10, "AB+": 7, "A-": 4, "B-": 1, "AB-": 1 },
    fulfillmentRate: 94,
    avgResponseTime: "38 min",
    activeDonors: 45200,
    activeHospitals: 83,
    pendingRequests: 12,
    criticalShortages: ["O-", "B-"]
  }
};

// ─── Notifications ────────────────────────────────────────────────────────────
const DEFAULT_NOTIFICATIONS = [
  { id: "notif-1", type: "critical",  icon: "emergency",         title: "Critical O- Shortage",           body: "St. Mary's needs O- donors NOW — 2.4 mi away",   time: "2 min ago",  read: false },
  { id: "notif-2", type: "match",     icon: "person_check",      title: "Donor Match Found",              body: "3 donors matched your A+ request at City Hospital", time: "14 min ago", read: false },
  { id: "notif-3", type: "badge",     icon: "military_tech",     title: "Badge Unlocked!",               body: "You earned the 'Emergency Hero' badge. 🎖️",          time: "1 hr ago",   read: false },
  { id: "notif-4", type: "schedule",  icon: "calendar_check",    title: "Donation Confirmed",             body: "Your donation at Red Cross is confirmed for Jul 28", time: "3 hrs ago",  read: true  },
  { id: "notif-5", type: "points",   icon: "star",              title: "Points Earned",                  body: "+200 VitalPoints added to your balance",            time: "5 hrs ago",  read: true  }
];

// ─── Chat Messages ────────────────────────────────────────────────────────────
const DEFAULT_CHAT = {
  activeRequestId: null,
  messages: [
    { id: "msg-1", sender: "bot",    text: "👋 You've been matched with City Hospital. They are expecting you at the Blood Bank entrance (1st floor, Wing B).", time: "2:14 PM", isBot: true },
    { id: "msg-2", sender: "user",   text: "I'm on my way!", time: "2:16 PM", isBot: false },
    { id: "msg-3", sender: "bot",    text: "✅ Hospital notified. Estimated drive time: ~12 min. Dr. Priya Sharma will meet you at reception.", time: "2:16 PM", isBot: true }
  ]
};

// ─── Blood Camps ──────────────────────────────────────────────────────────────
const DEFAULT_CAMPS = [
  {
    id: "camp-1",
    name: "Summer Save Drive",
    organizer: "Red Cross Center",
    date: "Jul 28, 2026",
    time: "9:00 AM – 4:00 PM",
    location: "Zilker Park, Austin",
    slotsTotal: 120,
    slotsBooked: 87,
    bloodTypes: ["All Types"],
    registered: false
  },
  {
    id: "camp-2",
    name: "University Blood Drive",
    organizer: "UT Austin Campus",
    date: "Aug 05, 2026",
    time: "10:00 AM – 6:00 PM",
    location: "UT Austin, Gregory Gym",
    slotsTotal: 200,
    slotsBooked: 134,
    bloodTypes: ["O+", "O-", "A+"],
    registered: true
  },
  {
    id: "camp-3",
    name: "Corporate Heroes Camp",
    organizer: "Tech District Partners",
    date: "Aug 12, 2026",
    time: "8:00 AM – 2:00 PM",
    location: "Domain Northside, Austin",
    slotsTotal: 80,
    slotsBooked: 22,
    bloodTypes: ["B+", "B-", "AB+", "AB-"],
    registered: false
  }
];

// ─── Leaderboard ──────────────────────────────────────────────────────────────
const DEFAULT_LEADERBOARD = [
  { rank: 1, name: "Elena Sofia",   bloodType: "AB-", totalUnits: 22, points: 4400, badge: "Centurion",   avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDBAXSnpyMtuc91gogzIaIPUcs_y-MOuz4dLEzQfgISTjU4WWiKRQdt9NRhfa7Qslmtr0r-zj9mm0U2v6JfARfw2tX1eLuR0OtH9P5Sfun918yW6iGYdZidVk3Y84a4h6JkwOUcqBI4P724EJALJUqrrzIw1EgPnoDAZjrbaHmuAuNObHC5DGJn5m20cR8SHnnUQoh1BHwq18ZlHrZpYogLjAD-O72Ooy81tcqOqTpNBaCiUoR-EsR6uw" },
  { rank: 2, name: "David Chen",    bloodType: "O-",  totalUnits: 15, points: 3000, badge: "Guardian",    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCwMSVA5_zaNuMWHVj1r70BdB5ecRNpkOqhrBS4BstOQZEXT0fOq0kW6IEzgtDaFL8mtBBmLZGJSQCsuDBREOPDzsVCOlX4zLtPHAIdzCg2JuQplGmPAA5R1W_plAnB3LleJBj5EJsgrt-1UXFRLu-h6B23Zke9i1qIDHsxfLPLsv22gz2Qt_nLfTiWHCTqHVm5twKWGuLPk6wZ7-mSYSZCNb4FJXp6noAZGwSudx8tL4Jpf1HlAqvqkg" },
  { rank: 3, name: "Alex Rivera",   bloodType: "O+",  totalUnits: 12, points: 2400, badge: "Gold Heart",  avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCSxmzOFdWoRnBDu1mgF02eNv4U26ccxtnFeeY_gKMeciTgQCVev9E-FiiIHeK6GpuNTabKmusi4CvdAl-y9EpY3YrCv0Y2AejWEz0nCEzfLCqWzlOdc7bigVoGhmk4frge2nHV-p6jdtnzGtnq0EoMNWwsSM5rTCAf_hj3Av_0GthwqWSZ6F2ADyHteFP7AnsPJiuKutwW7yd5V1oeX5Dv7V-oULY3kwpKdaSJMOhjnGqLHhRvUOH3UtA" },
  { rank: 4, name: "Sarah Jenkins", bloodType: "B+",  totalUnits: 8,  points: 1600, badge: "Lifesaver",   avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuB0Gg5mfpxwYjqXFYkAtrhKfa2n2j401W3ObTH-RSlz6EaDqdIDrw6zzMgTy58DkEHINkuunHMgdRvYDDVPNqgjNPUMH559jgU0ngntghkZHE4Op00A9gDfP4GvCAhaKZwRW2xkqDquFniB7dEIkgc9ccVcz26SamNtJQcU72A1XY8fFOFA7JjOBYDxN-RkAatpbTtGUqwhLFB2ydAZt2P4c4QlZUvZiIM2LscSWHnWFmzXaPa08dRpBA" },
  { rank: 5, name: "Marcus Rivera", bloodType: "A+",  totalUnits: 6,  points: 1200, badge: "Lifesaver",   avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuDG-6nSJLNAB9sDSNGvTqS5_SWi9lLBUnhIPy_R9oGeA-S6_8iNIneISwdA5Lh5cBIEV7RLdA9A0ElDp-bNIa54iJmYB72DgQDcdcL6uN4oVx4AFVKS_J2KDezLILtmV7iQqOzPTHlkKsyZXWjqGoKsOEmZCgA2gu6oXTVogT5eJw_F5kyOUJUWAvgcY9KDf-1XkqIZgqak3FMaHtK-CNNpeeU1P4zuXc5HssqBBhjLqt86qGtzXidelw" }
];

// ─── Hospitals list (for dropdowns) ──────────────────────────────────────────
export const HOSPITAL_LIST = [
  "City Hospital",
  "Regional Blood Bank",
  "City Medical Center",
  "Red Cross Center",
  "Pediatric Unit",
  "St. Mary's General Hospital"
];

// ─── State Init ───────────────────────────────────────────────────────────────
export const getInitialState = () => {
  const getOrSet = (key, defaultValue) => {
    const val = localStorage.getItem(`vitalpulse_${key}`);
    if (val) {
      try { return JSON.parse(val); } catch (e) { /* fallback */ }
    }
    localStorage.setItem(`vitalpulse_${key}`, JSON.stringify(defaultValue));
    return defaultValue;
  };

  return {
    user:          getOrSet("user",          DEFAULT_USER),
    requests:      getOrSet("requests",      DEFAULT_REQUESTS),
    history:       getOrSet("history",       DEFAULT_HISTORY),
    donors:        getOrSet("donors",        DEFAULT_DONORS),
    hospital:      getOrSet("hospital",      DEFAULT_HOSPITAL),
    adminData:     getOrSet("adminData",     DEFAULT_ADMIN_DATA),
    notifications: getOrSet("notifications", DEFAULT_NOTIFICATIONS),
    chat:          getOrSet("chat",          DEFAULT_CHAT),
    camps:         getOrSet("camps",         DEFAULT_CAMPS),
    leaderboard:   getOrSet("leaderboard",   DEFAULT_LEADERBOARD),
  };
};

export const saveState = (key, data) => {
  localStorage.setItem(`vitalpulse_${key}`, JSON.stringify(data));
};
