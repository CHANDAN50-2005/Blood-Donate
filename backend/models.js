import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String }, // Hashed password
  role: { 
    type: String, 
    enum: ['donor', 'requester', 'doctor', 'hospital', 'admin'], 
    default: 'donor' 
  },
  bloodType: { type: String, default: 'O+' },
  phone: { type: String },
  avatarUrl: { type: String },
  status: { type: String, default: 'Active' },
  
  // Donor-specific fields
  totalUnits: { type: Number, default: 0 },
  livesSaved: { type: Number, default: 0 },
  daysToEligibility: { type: Number, default: 0 },
  milestoneProgress: { type: Number, default: 0 },
  milestoneDonationsRemaining: { type: Number, default: 3 },
  isAvailable: { type: Boolean, default: true },
  privacyMode: { type: Boolean, default: false },
  rewardPoints: { type: Number, default: 500 },
  donorCardId: { type: String },
  rating: { type: Number, default: 5.0 },
  lastDonated: { type: String, default: 'Ready' },
  urgent: { type: Boolean, default: false },
  badges: [{ type: String }],
  
  // Requester / Patient specific fields
  emergencyContactName: { type: String },
  emergencyContactPhone: { type: String },
  activeCaseId: { type: String },
  
  // Doctor specific fields
  medicalLicenseNumber: { type: String },
  hospitalAffiliation: { type: String },
  verifiedDoctor: { type: Boolean, default: false },
  
  // Hospital / Institution specific
  institutionId: { type: String },
  
  // Location & Geospatial
  location: {
    lat: { type: Number, default: 30.2672 },
    lng: { type: Number, default: -97.7431 },
    city: { type: String, default: 'Austin, TX' },
    address: { type: String }
  },
  
  proofOfImpact: [{
    date: String,
    patientId: String,
    hospital: String,
    status: String
  }],
  distance: String,
  verified: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});

const RequestSchema = new mongoose.Schema({
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  patientName: { type: String, required: true },
  hospital: { type: String, required: true },
  distance: { type: String, default: '1.2 miles away' },
  bloodType: { type: String, required: true },
  component: { type: String, default: 'Whole Blood' },
  units: { type: Number, default: 1 },
  priority: { type: String, enum: ['regular', 'high', 'critical'], default: 'regular' },
  description: { type: String },
  impact: { type: String, default: 'Saves 3 Lives' },
  patientCaseId: { type: String },
  radius: { type: Number, default: 10 },
  lifecycle: { 
    type: String, 
    enum: ['posted', 'matched', 'en_route', 'arrived', 'completed', 'closed'], 
    default: 'posted' 
  },
  matchedDonors: { type: Number, default: 0 },
  acceptedDonorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  acceptedDonorName: { type: String },
  acceptedDonorPhone: { type: String },
  verifiedByDoctor: { type: Boolean, default: false },
  aiPriorityScore: { type: Number, default: 50 },
  aiRecommendation: { type: String },
  
  // Live GPS Tracking & ETA simulation
  liveRoute: {
    currentLat: { type: Number },
    currentLng: { type: Number },
    destinationLat: { type: Number },
    destinationLng: { type: Number },
    etaMinutes: { type: Number, default: 15 },
    isTracking: { type: Boolean, default: false }
  },
  
  postedAt: { type: String, default: 'just now' },
  createdAt: { type: Date, default: Date.now }
});

const HistorySchema = new mongoose.Schema({
  donorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  hospital: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, default: '14:30' },
  bloodType: { type: String, required: true },
  unitsDonated: { type: Number, default: 1 },
  recipient: { type: String, default: 'Emergency Trauma Patient' },
  type: { type: String, default: 'Whole Blood' },
  impact: { type: String, default: 'Saves 3 Lives' },
  rewardPointsEarned: { type: Number, default: 200 },
  status: { type: String, enum: ['Completed', 'Verified', 'Archived'], default: 'Completed' },
  verifiedBy: { type: String }
});

const HospitalSchema = new mongoose.Schema({
  name: { type: String, required: true },
  licenseId: { type: String, required: true },
  verified: { type: Boolean, default: true },
  adminName: { type: String },
  email: { type: String },
  phone: { type: String },
  address: { type: String },
  lat: { type: Number, default: 30.2849 },
  lng: { type: Number, default: -97.7341 },
  inventory: {
    "O-":  { units: Number, capacity: Number },
    "O+":  { units: Number, capacity: Number },
    "A+":  { units: Number, capacity: Number },
    "A-":  { units: Number, capacity: Number },
    "B+":  { units: Number, capacity: Number },
    "B-":  { units: Number, capacity: Number },
    "AB+": { units: Number, capacity: Number },
    "AB-": { units: Number, capacity: Number }
  },
  staff: [{
    name: String,
    role: String,
    status: String
  }],
  activeRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Request' }]
});

const AdminDataSchema = new mongoose.Schema({
  name: String,
  region: String,
  email: String,
  pendingApprovals: [{
    id: String,
    hospitalName: String,
    licenseId: String,
    submittedAt: String,
    contact: String,
    type: { type: String, default: 'Hospital' },
    status: String
  }],
  flaggedItems: [{
    id: String,
    type: { type: String },
    description: String,
    severity: String,
    reportedAt: String,
    targetUserEmail: String
  }],
  analytics: {
    monthlyDonations: [Number],
    bloodTypeBreakdown: { "O+": Number, "A+": Number, "B+": Number, "O-": Number, "AB+": Number, "A-": Number, "B-": Number, "AB-": Number },
    fulfillmentRate: Number,
    avgResponseTime: String,
    activeDonors: Number,
    activeHospitals: Number,
    totalUsers: { type: Number, default: 24500 },
    totalCompletedDonations: { type: Number, default: 18420 },
    pendingRequestsCount: { type: Number, default: 12 },
    criticalShortages: [String]
  }
});

const NotificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  targetRole: { type: String }, // 'all', 'donor', 'doctor', etc.
  type: { type: String },
  icon: String,
  title: String,
  body: String,
  time: String,
  read: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const ChatMessageSchema = new mongoose.Schema({
  sender: String,
  senderRole: String,
  text: String,
  time: String,
  isBot: Boolean
});

const ChatSchema = new mongoose.Schema({
  activeRequestId: String,
  messages: [ChatMessageSchema]
});

const CampSchema = new mongoose.Schema({
  name: String,
  organizer: String,
  date: String,
  time: String,
  location: String,
  slotsTotal: Number,
  slotsBooked: Number,
  bloodTypes: [String],
  registered: Boolean
});

const LeaderboardSchema = new mongoose.Schema({
  rank: Number,
  name: String,
  bloodType: String,
  totalUnits: Number,
  points: Number,
  badge: String,
  avatarUrl: String
});

export const User = mongoose.model('User', UserSchema);
export const Request = mongoose.model('Request', RequestSchema);
export const History = mongoose.model('History', HistorySchema);
export const Hospital = mongoose.model('Hospital', HospitalSchema);
export const AdminData = mongoose.model('AdminData', AdminDataSchema);
export const Notification = mongoose.model('Notification', NotificationSchema);
export const Chat = mongoose.model('Chat', ChatSchema);
export const Camp = mongoose.model('Camp', CampSchema);
export const Leaderboard = mongoose.model('Leaderboard', LeaderboardSchema);
