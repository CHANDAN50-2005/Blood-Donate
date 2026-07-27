import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { User, Request, History, Hospital, AdminData, Notification, Chat, Camp, Leaderboard } from './models.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vitalpulse';

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for LifeLink seeding...');

    // Clear existing collections
    await Promise.all([
      User.deleteMany({}),
      Request.deleteMany({}),
      History.deleteMany({}),
      Hospital.deleteMany({}),
      AdminData.deleteMany({}),
      Notification.deleteMany({}),
      Chat.deleteMany({}),
      Camp.deleteMany({}),
      Leaderboard.deleteMany({})
    ]);

    // Hash password for all demo accounts
    const salt = await bcrypt.genSalt(10);
    const demoPassword = await bcrypt.hash('password123', salt);

    // ─── 1. Create 5 Demo Accounts (One for each Role) ────────────────────────
    const donorUser = await User.create({
      name: "Alex Rivera",
      email: "donor@lifelink.org",
      password: demoPassword,
      role: "donor",
      bloodType: "O+",
      status: "Gold Donor",
      totalUnits: 12,
      livesSaved: 36,
      daysToEligibility: 0,
      phone: "+1 (555) 123-4567",
      avatarUrl: "https://i.pravatar.cc/150?u=donor",
      milestoneProgress: 80,
      milestoneDonationsRemaining: 3,
      isAvailable: true,
      privacyMode: false,
      rewardPoints: 2400,
      donorCardId: "LL-9982-AX",
      rating: 4.9,
      lastDonated: "60 days ago",
      badges: ["Universal Donor", "Speed Demon", "Life Saver III"],
      location: { lat: 30.2672, lng: -97.7431, city: "Austin, TX", address: "700 Congress Ave" },
      proofOfImpact: [
        { date: "Oct 12, 2025", patientId: "PT-883", hospital: "City Medical Center", status: "Transfused" },
        { date: "Aug 04, 2025", patientId: "PT-402", hospital: "St. Mary's General Hospital", status: "Transfused in Surgery" }
      ],
      verified: true
    });

    const requesterUser = await User.create({
      name: "Maria Garcia",
      email: "requester@lifelink.org",
      password: demoPassword,
      role: "requester",
      bloodType: "A-",
      phone: "+1 (555) 301-4499",
      avatarUrl: "https://i.pravatar.cc/150?u=requester",
      emergencyContactName: "Carlos Garcia (Husband)",
      emergencyContactPhone: "+1 (555) 301-4500",
      activeCaseId: "CASE-9921",
      location: { lat: 30.2756, lng: -97.7400, city: "Austin, TX", address: "City Medical Center ER" },
      verified: true
    });

    const doctorUser = await User.create({
      name: "Dr. Sarah Chen",
      email: "doctor@lifelink.org",
      password: demoPassword,
      role: "doctor",
      phone: "+1 (555) 998-3321",
      avatarUrl: "https://i.pravatar.cc/150?u=doctor",
      medicalLicenseNumber: "MD-88291-TX",
      hospitalAffiliation: "City Medical Center",
      verifiedDoctor: true,
      location: { lat: 30.2849, lng: -97.7341, city: "Austin, TX", address: "100 Medical Pkwy" },
      verified: true
    });

    const hospitalAdminUser = await User.create({
      name: "Marcus Johnson",
      email: "hospital@lifelink.org",
      password: demoPassword,
      role: "hospital",
      phone: "+1 (555) 998-4400",
      avatarUrl: "https://i.pravatar.cc/150?u=hospital",
      institutionId: "CMC-001",
      hospitalAffiliation: "City Medical Center",
      location: { lat: 30.2849, lng: -97.7341, city: "Austin, TX", address: "100 Medical Pkwy" },
      verified: true
    });

    const adminUser = await User.create({
      name: "System Administrator",
      email: "admin@lifelink.org",
      password: demoPassword,
      role: "admin",
      phone: "+1 (555) 000-9999",
      avatarUrl: "https://i.pravatar.cc/150?u=admin",
      location: { lat: 30.2672, lng: -97.7431, city: "Austin, TX" },
      verified: true
    });

    // ─── 2. Create Additional Donors & Doctors for Map & AI Matching ──────────
    const otherDonors = await User.insertMany([
      { name: "David K.", email: "david@example.com", password: demoPassword, role: "donor", bloodType: "O-", totalUnits: 45, rewardPoints: 12500, isAvailable: true, distance: "0.8 miles away", rating: 5.0, lastDonated: "40 days ago", verified: true, location: { lat: 30.2710, lng: -97.7490, city: "Austin, TX" }, badges: ["Universal Donor", "Night Owl Responder"] },
      { name: "Elena Sofia", email: "elena@example.com", password: demoPassword, role: "donor", bloodType: "AB-", totalUnits: 8, rewardPoints: 1800, isAvailable: true, distance: "1.5 miles away", urgent: true, rating: 4.9, lastDonated: "Ready", verified: true, location: { lat: 30.2800, lng: -97.7200, city: "Austin, TX" }, badges: ["Speed Demon"] },
      { name: "Michael Vance", email: "michael@example.com", password: demoPassword, role: "donor", bloodType: "O+", totalUnits: 15, rewardPoints: 3200, isAvailable: true, distance: "2.1 miles away", rating: 4.7, lastDonated: "15 days ago", verified: true, location: { lat: 30.2600, lng: -97.7550, city: "Austin, TX" } },
      { name: "Samantha Lee", email: "sam@example.com", password: demoPassword, role: "donor", bloodType: "A+", totalUnits: 22, rewardPoints: 5400, isAvailable: false, distance: "3.4 miles away", rating: 4.8, lastDonated: "90 days ago", verified: true, location: { lat: 30.2950, lng: -97.7450, city: "Austin, TX" } }
    ]);

    // ─── 3. Create Hospital Institution ───────────────────────────────────────
    const hospital = await Hospital.create({
      name: "City Medical Center",
      licenseId: "LIC-99827-TX",
      verified: true,
      adminName: "Dr. Sarah Chen",
      email: "bloodbank@citymedical.org",
      phone: "+1 (555) 998-3321",
      address: "100 Medical Pkwy, Austin, TX",
      lat: 30.2849,
      lng: -97.7341,
      inventory: {
        "O-":  { units: 8,  capacity: 50 }, // Low stock trigger for AI prediction
        "O+":  { units: 42, capacity: 100 },
        "A+":  { units: 35, capacity: 80 },
        "A-":  { units: 12, capacity: 40 },
        "B+":  { units: 20, capacity: 50 },
        "B-":  { units: 4,  capacity: 30 }, // Critical shortage trigger
        "AB+": { units: 15, capacity: 30 },
        "AB-": { units: 3,  capacity: 20 }
      },
      staff: [
        { name: "Dr. Sarah Chen", role: "Blood Bank Director", status: "Active" },
        { name: "Marcus Johnson", role: "Inventory Manager", status: "Active" },
        { name: "Dr. Emily Wong", role: "Trauma Surgeon", status: "On-Call" }
      ],
      activeRequests: []
    });

    // ─── 4. Create Active Emergency Requests with AI Metadata ────────────────
    const req1 = await Request.create({
      requesterId: requesterUser._id,
      doctorId: doctorUser._id,
      patientName: "Lucas Garcia (Pediatric Trauma)",
      hospital: "City Medical Center",
      distance: "1.2 miles away",
      bloodType: "O-",
      component: "Whole Blood",
      units: 3,
      priority: "critical",
      description: "Emergency pediatric trauma following vehicular accident. Immediate universal O- required.",
      impact: "Saves 3 Lives",
      patientCaseId: "CASE-9921",
      radius: 15,
      lifecycle: "matched",
      matchedDonors: 3,
      verifiedByDoctor: true,
      aiPriorityScore: 96,
      aiRecommendation: "Broadcast emergency alert to all donors within 15-mile radius immediately. High pediatric trauma priority.",
      postedAt: "8 mins ago"
    });

    const req2 = await Request.create({
      requesterId: requesterUser._id,
      patientName: "Robert Vance",
      hospital: "St. Mary's General Hospital",
      distance: "2.4 miles away",
      bloodType: "AB-",
      component: "Platelets",
      units: 2,
      priority: "high",
      description: "Scheduled oncology transplant surgery requiring AB- platelet support.",
      impact: "Saves 2 Lives",
      patientCaseId: "SMG-4018",
      radius: 10,
      lifecycle: "en_route",
      matchedDonors: 1,
      acceptedDonorId: otherDonors[1]._id,
      acceptedDonorName: "Elena Sofia",
      acceptedDonorPhone: "+1 (555) 202-3311",
      verifiedByDoctor: false,
      aiPriorityScore: 78,
      aiRecommendation: "Notify top-matched available donors in standard queue.",
      liveRoute: {
        currentLat: 30.278,
        currentLng: -97.730,
        destinationLat: 30.2580,
        destinationLng: -97.7500,
        etaMinutes: 6,
        isTracking: true
      },
      postedAt: "25 mins ago"
    });

    const req3 = await Request.create({
      patientName: "Emergency Ward Overflow",
      hospital: "Pediatric Unit",
      distance: "3.2 miles away",
      bloodType: "B-",
      component: "Whole Blood",
      units: 4,
      priority: "critical",
      description: "Severe neonatal ward shortage of B- blood. Every minute counts.",
      impact: "Saves 3 Lives",
      patientCaseId: "PEU-0093",
      radius: 20,
      lifecycle: "posted",
      matchedDonors: 0,
      verifiedByDoctor: true,
      aiPriorityScore: 89,
      aiRecommendation: "Critical inventory depletion warning. Immediate community broadcast initiated.",
      postedAt: "12 mins ago"
    });

    hospital.activeRequests.push(req1._id);
    await hospital.save();

    // ─── 5. Create Complete Donation History Records ──────────────────────────
    await History.create([
      { donorId: donorUser._id, requesterId: requesterUser._id, hospital: "City Medical Center", date: "October 14, 2025", time: "14:20", bloodType: "O+", unitsDonated: 1, recipient: "PT-883 (Trauma Recovery)", type: "Whole Blood", impact: "Saves 3 Lives", rewardPointsEarned: 200, status: "Completed", verifiedBy: "Dr. Sarah Chen" },
      { donorId: donorUser._id, hospital: "Regional Blood Bank", date: "July 22, 2025", time: "11:00", bloodType: "O+", unitsDonated: 1, recipient: "PT-309 (Oncology)", type: "Power Red", impact: "Heroic Act", rewardPointsEarned: 300, status: "Completed", verifiedBy: "Dr. Marcus Vance" },
      { donorId: otherDonors[0]._id, hospital: "City Medical Center", date: "September 05, 2025", time: "16:45", bloodType: "O-", unitsDonated: 2, recipient: "Emergency Trauma Surgery", type: "Whole Blood", impact: "Saves 6 Lives", rewardPointsEarned: 400, status: "Completed", verifiedBy: "Dr. Sarah Chen" }
    ]);

    // ─── 6. Create Camps & Leaderboard ────────────────────────────────────────
    await Camp.create([
      { name: "Downtown Emergency Blood Drive", organizer: "Red Cross & LifeLink", date: "Oct 24", time: "9:00 AM - 5:00 PM", location: "Austin Civic Center", slotsTotal: 60, slotsBooked: 42, bloodTypes: ["O-", "O+", "A-"], registered: false },
      { name: "University Campus Hero Drive", organizer: "Student Medical Union", date: "Oct 28", time: "10:00 AM - 6:00 PM", location: "Main Campus Gym", slotsTotal: 100, slotsBooked: 89, bloodTypes: ["All Types"], registered: true }
    ]);

    await Leaderboard.create([
      { rank: 1, name: "David K.", bloodType: "O-", totalUnits: 45, points: 12500, badge: "military_tech", avatarUrl: "https://i.pravatar.cc/150?u=david" },
      { rank: 2, name: "Samantha Lee", bloodType: "A+", totalUnits: 22, points: 5400, badge: "star", avatarUrl: "https://i.pravatar.cc/150?u=sam" },
      { rank: 3, name: "Alex Rivera", bloodType: "O+", totalUnits: 12, points: 2400, badge: "shield", avatarUrl: "https://i.pravatar.cc/150?u=donor" },
      { rank: 4, name: "Elena Sofia", bloodType: "AB-", totalUnits: 8, points: 1800, badge: "favorite", avatarUrl: "https://i.pravatar.cc/150?u=elena" }
    ]);

    // ─── 7. Create Admin Analytics Data ───────────────────────────────────────
    await AdminData.create({
      name: "System Administrator",
      region: "Texas Central Region",
      email: "admin@lifelink.org",
      pendingApprovals: [
        { id: "app-1", hospitalName: "Northside Emergency Clinic", licenseId: "LIC-4451-TX", submittedAt: "2 hrs ago", contact: "dr.smith@northside.org", type: "Hospital", status: "pending" },
        { id: "app-2", hospitalName: "Dr. Marcus Vance", licenseId: "MD-99120-TX", submittedAt: "5 hrs ago", contact: "mvance@txmed.org", type: "Doctor", status: "pending" }
      ],
      flaggedItems: [
        { id: "flag-1", type: "Suspicious Activity", description: "User account 'JohnD' reported for sending unrelated spam ads in emergency chat.", severity: "high", reportedAt: "1 hr ago", targetUserEmail: "johnd@example.com" }
      ],
      analytics: {
        monthlyDonations: [480, 540, 510, 630, 610, 820],
        bloodTypeBreakdown: { "O+": 38, "A+": 34, "B+": 9, "O-": 8, "AB+": 3, "A-": 5, "B-": 2, "AB-": 1 },
        fulfillmentRate: 95.4,
        avgResponseTime: "18 mins",
        activeDonors: 14205,
        activeHospitals: 52,
        totalUsers: 24500,
        totalCompletedDonations: 18420,
        pendingRequestsCount: 14,
        criticalShortages: ["O-", "B-"]
      }
    });

    console.log('LifeLink Database seeded successfully with 5 Demo Accounts (password: password123)!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
