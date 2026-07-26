import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: String,
  bloodType: String,
  status: String,
  totalUnits: Number,
  livesSaved: Number,
  daysToEligibility: Number,
  email: String,
  phone: String,
  avatarUrl: String,
  milestoneProgress: Number,
  milestoneDonationsRemaining: Number,
  isAvailable: Boolean,
  privacyMode: Boolean,
  rewardPoints: Number,
  donorCardId: String,
  location: {
    lat: Number,
    lng: Number,
    city: String
  },
  proofOfImpact: [{
    date: String,
    patientId: String,
    hospital: String,
    status: String
  }],
  distance: String,
  rating: Number,
  lastDonated: String,
  urgent: Boolean,
  verified: Boolean
});

const RequestSchema = new mongoose.Schema({
  hospital: String,
  distance: String,
  bloodType: String,
  component: String,
  units: Number,
  priority: String,
  description: String,
  impact: String,
  patientCaseId: String,
  radius: Number,
  lifecycle: String,
  matchedDonors: Number,
  postedAt: String
});

const HistorySchema = new mongoose.Schema({
  hospital: String,
  date: String,
  type: String,
  impact: String,
  status: String
});

const HospitalSchema = new mongoose.Schema({
  name: String,
  licenseId: String,
  verified: Boolean,
  adminName: String,
  email: String,
  phone: String,
  address: String,
  lat: Number,
  lng: Number,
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
    hospitalName: String,
    licenseId: String,
    submittedAt: String,
    contact: String,
    status: String
  }],
  flaggedItems: [{
    type: { type: String }, // 'type' is a reserved keyword in Mongoose, using object notation
    description: String,
    severity: String,
    reportedAt: String
  }],
  analytics: {
    monthlyDonations: [Number],
    bloodTypeBreakdown: { "O+": Number, "A+": Number, "B+": Number, "O-": Number, "AB+": Number, "A-": Number, "B-": Number, "AB-": Number },
    fulfillmentRate: Number,
    avgResponseTime: String,
    activeDonors: Number,
    activeHospitals: Number,
    pendingRequests: Number,
    criticalShortages: [String]
  }
});

const NotificationSchema = new mongoose.Schema({
  type: { type: String },
  icon: String,
  title: String,
  body: String,
  time: String,
  read: Boolean
});

const ChatMessageSchema = new mongoose.Schema({
  sender: String,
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
