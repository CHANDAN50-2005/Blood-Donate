import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User, Request, History, Hospital, AdminData, Notification, Chat, Camp, Leaderboard } from './models.js';

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vitalpulse';

async function seedDatabase() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB for seeding');

    // Clear existing data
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

    // Create User (Donor)
    const donor = await User.create({
      name: "Alex Rivera",
      bloodType: "O+",
      status: "Eligible Now",
      totalUnits: 12,
      livesSaved: 36,
      daysToEligibility: 0,
      email: "alex.rivera@example.com",
      phone: "+1 (555) 123-4567",
      avatarUrl: "https://i.pravatar.cc/150?u=a042581f4e29026704d",
      milestoneProgress: 80,
      milestoneDonationsRemaining: 3,
      isAvailable: true,
      privacyMode: false,
      rewardPoints: 2400,
      donorCardId: "VP-9982-AX",
      location: { lat: 30.2672, lng: -97.7431, city: "Austin, TX" },
      proofOfImpact: [
        { date: "Oct 12, 2023", patientId: "PT-883", hospital: "City Medical Center", status: "Transfused" }
      ]
    });

    // Create other users for the map
    await User.insertMany([
      { name: "Sarah J.", bloodType: "A-", distance: "0.8 miles away", rating: 4.9, lastDonated: "2 months ago", verified: true, location: { lat: 30.27, lng: -97.75 }, status: "donor" },
      { name: "Michael T.", bloodType: "O+", distance: "1.2 miles away", rating: 4.7, lastDonated: "1 month ago", verified: true, location: { lat: 30.26, lng: -97.73 }, status: "donor" },
      { name: "Elena S.", bloodType: "AB-", distance: "2.5 miles away", urgent: true, rating: 5.0, lastDonated: "Ready", verified: true, location: { lat: 30.28, lng: -97.72 }, status: "donor" }
    ]);

    // Create Hospital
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
        "O-":  { units: 12, capacity: 50 },
        "O+":  { units: 45, capacity: 100 },
        "A+":  { units: 32, capacity: 80 },
        "A-":  { units: 8,  capacity: 40 },
        "B+":  { units: 18, capacity: 50 },
        "B-":  { units: 5,  capacity: 30 },
        "AB+": { units: 14, capacity: 30 },
        "AB-": { units: 2,  capacity: 20 }
      },
      staff: [
        { name: "Dr. Sarah Chen", role: "Blood Bank Director", status: "Active" },
        { name: "Marcus Johnson", role: "Inventory Manager", status: "Active" },
        { name: "Dr. Emily Wong", role: "Trauma Surgeon", status: "On-Call" }
      ],
      activeRequests: []
    });

    // Create Requests
    const req1 = await Request.create({
      hospital: "City Medical Center",
      distance: "2.4 miles away",
      bloodType: "O-",
      component: "Whole Blood",
      units: 4,
      priority: "critical",
      description: "Emergency trauma patient, immediate O- required.",
      impact: "Saves 3 Lives",
      patientCaseId: "REQ-7782",
      radius: 10,
      lifecycle: "matched",
      matchedDonors: 3,
      postedAt: "10 mins ago"
    });

    const req2 = await Request.create({
      hospital: "Pediatric Unit",
      distance: "3.1 miles away",
      bloodType: "AB+",
      component: "Platelets",
      units: 2,
      priority: "high",
      description: "Scheduled surgery, low platelets.",
      impact: "Saves 1 Life",
      patientCaseId: "REQ-7783",
      radius: 15,
      lifecycle: "posted",
      matchedDonors: 0,
      postedAt: "1 hour ago"
    });

    hospital.activeRequests.push(req1._id);
    hospital.activeRequests.push(req2._id);
    await hospital.save();

    // Create Camps
    await Camp.create([
      { name: "Downtown Community Drive", organizer: "Red Cross", date: "Oct 24", time: "9:00 AM - 4:00 PM", location: "Civic Center", slotsTotal: 50, slotsBooked: 32, bloodTypes: ["O-", "O+"], registered: false },
      { name: "University Blood Drive", organizer: "Student Union", date: "Oct 28", time: "10:00 AM - 6:00 PM", location: "Main Campus Gym", slotsTotal: 100, slotsBooked: 89, bloodTypes: ["All Types"], registered: true }
    ]);

    // Create Admin Data
    await AdminData.create({
      name: "System Admin",
      region: "Texas Central",
      email: "admin@vitalpulse.org",
      pendingApprovals: [
        { hospitalName: "Northside Clinic", licenseId: "LIC-4451", submittedAt: "2 hrs ago", contact: "dr.smith@northside.org", status: "pending" },
        { hospitalName: "Valley General", licenseId: "LIC-8892", submittedAt: "1 day ago", contact: "admin@valley.org", status: "pending" }
      ],
      flaggedItems: [
        { type: "Fake Profile", description: "User 'JohnD' reported for spam messages.", severity: "high", reportedAt: "1 hr ago" }
      ],
      analytics: {
        monthlyDonations: [450, 520, 480, 610, 590, 750],
        bloodTypeBreakdown: { "O+": 38, "A+": 34, "B+": 9, "O-": 7, "AB+": 3, "A-": 6, "B-": 2, "AB-": 1 },
        fulfillmentRate: 94.2,
        avgResponseTime: "42 mins",
        activeDonors: 14205,
        activeHospitals: 48,
        pendingRequests: 12,
        criticalShortages: ["O-", "AB-"]
      }
    });

    // Create Leaderboard
    await Leaderboard.create([
      { rank: 1, name: "David K.", bloodType: "O+", totalUnits: 45, points: 12500, badge: "military_tech", avatarUrl: "https://i.pravatar.cc/150?u=1" },
      { rank: 2, name: "Maria S.", bloodType: "A-", totalUnits: 38, points: 10200, badge: "star", avatarUrl: "https://i.pravatar.cc/150?u=2" },
      { rank: 3, name: "Alex Rivera", bloodType: "O+", totalUnits: 12, points: 2400, badge: "shield", avatarUrl: "https://i.pravatar.cc/150?u=a042581f4e29026704d" }
    ]);

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seedDatabase();
