import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { 
  User, Request, History, Hospital, AdminData, Notification, Chat, Camp, Leaderboard 
} from './models.js';
import { verifyToken, requireRole, generateToken } from './middleware/auth.js';
import { aiService } from './services/aiService.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vitalpulse';

app.use(cors());
app.use(express.json());

// ─── Socket.io Real-Time Event Engine ──────────────────────────────────────────
const activeRoutes = new Map(); // Store active GPS simulation timers

io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Join user-specific or role-specific rooms
  socket.on('join_room', ({ userId, role }) => {
    if (userId) socket.join(`user_${userId}`);
    if (role) socket.join(`role_${role}`);
    console.log(`Socket ${socket.id} joined room: role_${role}, user_${userId}`);
  });

  // Join a specific request chat/tracking room
  socket.on('join_request_room', (requestId) => {
    if (requestId) {
      socket.join(`req_${requestId}`);
      console.log(`Socket ${socket.id} joined request room: req_${requestId}`);
    }
  });

  // Emergency Request Broadcast
  socket.on('broadcast_request', async (requestData) => {
    console.log('Live emergency broadcast received:', requestData.bloodType);
    // Broadcast alert to all online donors and hospitals
    io.to('role_donor').to('role_hospital').to('role_doctor').emit('new_emergency_alert', requestData);
  });

  // Donor Acceptance & Live Route Tracking Simulation
  socket.on('accept_request', async ({ requestId, donorId, donorName, donorPhone, donorLat, donorLng }) => {
    try {
      const reqDoc = await Request.findById(requestId);
      if (!reqDoc) return;

      reqDoc.lifecycle = 'en_route';
      reqDoc.acceptedDonorId = donorId;
      reqDoc.acceptedDonorName = donorName;
      reqDoc.acceptedDonorPhone = donorPhone || '+1 (555) 019-9988';
      
      // Initialize live tracking
      const startLat = donorLat || 30.27;
      const startLng = donorLng || -97.75;
      const destLat = 30.2849; // Default hospital lat
      const destLng = -97.7341;
      
      reqDoc.liveRoute = {
        currentLat: startLat,
        currentLng: startLng,
        destinationLat: destLat,
        destinationLng: destLng,
        etaMinutes: 12,
        isTracking: true
      };

      await reqDoc.save();

      // Emit accepted event to requester and hospital
      io.emit('request_accepted', reqDoc);
      io.to(`req_${requestId}`).emit('request_accepted', reqDoc);

      // Start simulated GPS route tracking
      if (activeRoutes.has(requestId)) clearInterval(activeRoutes.get(requestId));
      
      let currentLat = startLat;
      let currentLng = startLng;
      let eta = 12;

      const timer = setInterval(async () => {
        eta = Math.max(1, eta - 1);
        currentLat += (destLat - currentLat) * 0.15;
        currentLng += (destLng - currentLng) * 0.15;

        if (eta <= 1) {
          clearInterval(timer);
          activeRoutes.delete(requestId);
          reqDoc.lifecycle = 'arrived';
          reqDoc.liveRoute.etaMinutes = 0;
          reqDoc.liveRoute.isTracking = false;
          await reqDoc.save();
          io.emit('donor_arrived', { requestId, donorName, hospital: reqDoc.hospital });
          return;
        }

        const updateData = {
          requestId,
          currentLat: Number(currentLat.toFixed(5)),
          currentLng: Number(currentLng.toFixed(5)),
          etaMinutes: eta
        };

        reqDoc.liveRoute.currentLat = updateData.currentLat;
        reqDoc.liveRoute.currentLng = updateData.currentLng;
        reqDoc.liveRoute.etaMinutes = eta;
        await reqDoc.save();

        io.emit('location_update', updateData);
        io.to(`req_${requestId}`).emit('location_update', updateData);
      }, 3000); // Update every 3 seconds for smooth simulation

      activeRoutes.set(requestId, timer);
    } catch (err) {
      console.error('Error in accept_request socket:', err);
    }
  });

  // Real-time Chat Messages
  socket.on('send_chat', async ({ requestId, sender, senderRole, text }) => {
    try {
      const msg = {
        sender: sender || 'User',
        senderRole: senderRole || 'Donor',
        text,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isBot: false
      };

      let chatDoc = await Chat.findOne({ activeRequestId: requestId });
      if (!chatDoc) {
        chatDoc = new Chat({ activeRequestId: requestId, messages: [] });
      }
      chatDoc.messages.push(msg);
      await chatDoc.save();

      io.emit('new_chat_message', { requestId, message: msg });
      io.to(`req_${requestId}`).emit('new_chat_message', { requestId, message: msg });
    } catch (err) {
      console.error('Error in send_chat socket:', err);
    }
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// ─── Authentication API Endpoints ──────────────────────────────────────────────
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role, bloodType, phone, location } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Please provide name, email, and password.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'donor',
      bloodType: bloodType || 'O+',
      phone: phone || '+1 (555) 000-1122',
      location: location || { lat: 30.2672, lng: -97.7431, city: 'Austin, TX' },
      rewardPoints: role === 'donor' ? 500 : 0,
      verified: true
    });

    await newUser.save();
    const token = generateToken(newUser);

    const userObj = newUser.toObject();
    delete userObj.password;

    res.status(201).json({ token, user: userObj });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user || !user.password) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ error: 'Account suspended due to policy violation. Please contact administration.' });
    }

    const token = generateToken(user);
    const userObj = user.toObject();
    delete userObj.password;

    res.json({ token, user: userObj });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/auth/me', verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ─── Users & Roles Endpoints ───────────────────────────────────────────────────
app.get('/api/users/me', async (req, res) => {
  try {
    let user = await User.findOne({ role: 'donor' }).select('-password');
    if (!user) user = await User.findOne().select('-password');
    if (!user) user = {};
    res.json(user);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/users/me', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate({}, req.body, { new: true, upsert: true }).select('-password');
    res.json(user);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/donors', async (req, res) => {
  try {
    const donors = await User.find({ role: 'donor', status: { $ne: 'Suspended' } }).select('-password');
    res.json(donors);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/users/role/:role', async (req, res) => {
  try {
    const users = await User.find({ role: req.params.role }).select('-password');
    res.json(users);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── AI Integration Endpoints ──────────────────────────────────────────────────
app.post('/api/ai/rank', async (req, res) => {
  try {
    const { request } = req.body;
    const donors = await User.find({ role: 'donor', isAvailable: true, status: { $ne: 'Suspended' } }).select('-password');
    const ranked = aiService.rankDonors(request || {}, donors);
    res.json({ rankedDonors: ranked, totalEvaluated: donors.length });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/ai/prioritize', async (req, res) => {
  try {
    const { requestData } = req.body;
    const hospital = await Hospital.findOne() || {};
    const prioritization = aiService.prioritizeRequest(requestData || {}, hospital.inventory || {});
    res.json(prioritization);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/ai/faq', async (req, res) => {
  try {
    const { query } = req.body;
    const answer = aiService.answerFaq(query || '');
    res.json(answer);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/ai/predict-shortages', async (req, res) => {
  try {
    const hospital = await Hospital.findOne() || {};
    const predictions = aiService.predictShortages(hospital.inventory || {});
    res.json({ shortageAlerts: predictions, timestamp: new Date().toISOString() });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/ai/check-duplicate', async (req, res) => {
  try {
    const { requestData } = req.body;
    const activeReqs = await Request.find({ lifecycle: { $in: ['posted', 'matched', 'en_route', 'arrived'] } });
    const check = aiService.detectDuplicates(requestData || {}, activeReqs);
    res.json(check);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── Emergency Requests Endpoints ──────────────────────────────────────────────
app.get('/api/requests', async (req, res) => {
  try {
    const requests = await Request.find().sort({ _id: -1 });
    res.json(requests);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/requests', async (req, res) => {
  try {
    const reqData = req.body;
    
    // Auto-calculate AI Priority Score
    const hospital = await Hospital.findOne() || {};
    const aiPriority = aiService.prioritizeRequest(reqData, hospital.inventory || {});
    
    const newReq = new Request({
      ...reqData,
      aiPriorityScore: aiPriority.aiPriorityScore,
      aiRecommendation: aiPriority.aiRecommendation,
      priority: reqData.priority || aiPriority.priorityLevel.toLowerCase()
    });
    
    await newReq.save();
    
    // If hospital exists, link active request
    if (hospital._id) {
      hospital.activeRequests.push(newReq._id);
      await hospital.save();
    }
    
    // Emit live WebSocket broadcast
    io.emit('new_emergency_alert', newReq);
    
    res.status(201).json(newReq);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/requests/:id', async (req, res) => {
  try {
    const updated = await Request.findByIdAndUpdate(req.params.id, req.body, { new: true });
    io.emit('request_updated', updated);
    res.json(updated);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Doctor verifies a request
app.post('/api/requests/verify/:id', async (req, res) => {
  try {
    const updated = await Request.findByIdAndUpdate(
      req.params.id, 
      { verifiedByDoctor: true, priority: 'critical', aiPriorityScore: 95 }, 
      { new: true }
    );
    io.emit('request_updated', updated);
    res.json(updated);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Doctor / Hospital confirms successful donation completion
app.post('/api/requests/complete/:id', async (req, res) => {
  try {
    const { unitsDonated, verifiedBy } = req.body;
    const reqDoc = await Request.findById(req.params.id);
    if (!reqDoc) return res.status(404).json({ error: 'Request not found' });

    reqDoc.lifecycle = 'completed';
    await reqDoc.save();

    // Reward the donor if acceptedDonorId is set
    let donorName = reqDoc.acceptedDonorName || 'Anonymous Hero';
    if (reqDoc.acceptedDonorId) {
      const donor = await User.findById(reqDoc.acceptedDonorId);
      if (donor) {
        donor.totalUnits = (donor.totalUnits || 0) + (unitsDonated || reqDoc.units || 1);
        donor.livesSaved = (donor.livesSaved || 0) + ((unitsDonated || reqDoc.units || 1) * 3);
        donor.rewardPoints = (donor.rewardPoints || 0) + 250; // +250 points reward!
        donor.daysToEligibility = 56;
        donor.lastDonated = 'Today';
        if (donor.totalUnits >= 5 && !donor.badges.includes('Speed Demon')) donor.badges.push('Speed Demon');
        if (donor.livesSaved >= 15 && !donor.badges.includes('Life Saver III')) donor.badges.push('Life Saver III');
        await donor.save();
        donorName = donor.name;
      }
    }

    // Create official donation history record
    const historyEntry = new History({
      donorId: reqDoc.acceptedDonorId,
      requesterId: reqDoc.requesterId,
      hospital: reqDoc.hospital,
      date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      bloodType: reqDoc.bloodType,
      unitsDonated: unitsDonated || reqDoc.units || 1,
      recipient: reqDoc.patientName || 'Emergency Trauma Patient',
      type: reqDoc.component || 'Whole Blood',
      impact: `Saves ${(unitsDonated || reqDoc.units || 1) * 3} Lives`,
      rewardPointsEarned: 250,
      status: 'Completed',
      verifiedBy: verifiedBy || 'Attending Physician'
    });
    await historyEntry.save();

    // Notify all via socket
    io.emit('request_completed', { requestId: reqDoc._id, donorName, hospital: reqDoc.hospital, pointsAwarded: 250 });
    
    res.json({ success: true, request: reqDoc, historyRecord: historyEntry });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── History & Records Endpoints ───────────────────────────────────────────────
app.get('/api/history', async (req, res) => {
  try {
    const history = await History.find().sort({ _id: -1 });
    res.json(history);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/history', async (req, res) => {
  try {
    const newEntry = new History(req.body);
    await newEntry.save();
    res.status(201).json(newEntry);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── Hospitals Endpoints ───────────────────────────────────────────────────────
app.get('/api/hospital', async (req, res) => {
  try {
    let hospital = await Hospital.findOne().populate('activeRequests');
    if (!hospital) hospital = {};
    res.json(hospital);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/hospital', async (req, res) => {
  try {
    const hospital = await Hospital.findOneAndUpdate({}, req.body, { new: true, upsert: true }).populate('activeRequests');
    io.emit('hospital_updated', hospital);
    res.json(hospital);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── Admin & Governance Endpoints ──────────────────────────────────────────────
app.get('/api/admin', async (req, res) => {
  try {
    let admin = await AdminData.findOne();
    if (!admin) admin = {};
    res.json(admin);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Admin verifies a hospital or doctor
app.put('/api/admin/verify/:id', async (req, res) => {
  try {
    const { type } = req.body;
    if (type === 'Doctor') {
      await User.findByIdAndUpdate(req.params.id, { verifiedDoctor: true, verified: true });
    } else {
      await Hospital.findByIdAndUpdate(req.params.id, { verified: true });
    }
    res.json({ success: true, verifiedId: req.params.id });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Admin suspends a fraudulent user
app.put('/api/admin/suspend/:id', async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(req.params.id, { status: 'Suspended', isAvailable: false }, { new: true }).select('-password');
    io.emit('user_suspended', { userId: req.params.id });
    res.json(updated);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── Notifications Endpoints ───────────────────────────────────────────────────
app.get('/api/notifications', async (req, res) => {
  try {
    const notifs = await Notification.find().sort({ _id: -1 }).limit(30);
    res.json(notifs);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/notifications', async (req, res) => {
  try {
    const newNotif = new Notification(req.body);
    await newNotif.save();
    io.emit('new_notification', newNotif);
    res.status(201).json(newNotif);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/notifications/dismiss/:id', async (req, res) => {
  try {
    await Notification.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/notifications/dismissAll', async (req, res) => {
  try {
    await Notification.updateMany({}, { read: true });
    res.json({ success: true });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── Chat Endpoints ────────────────────────────────────────────────────────────
app.get('/api/chat', async (req, res) => {
  try {
    const { requestId } = req.query;
    if (requestId) {
      let chatDoc = await Chat.findOne({ activeRequestId: requestId });
      if (!chatDoc) chatDoc = { activeRequestId: requestId, messages: [] };
      return res.json(chatDoc);
    }
    let chat = await Chat.findOne();
    if (!chat) chat = { messages: [] };
    res.json(chat);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/chat/messages', async (req, res) => {
  try {
    const { activeRequestId, message } = req.body;
    let chat = await Chat.findOne({ activeRequestId: activeRequestId || 'default' });
    if (!chat) chat = new Chat({ activeRequestId: activeRequestId || 'default', messages: [] });
    
    const msgObj = message || req.body;
    chat.messages.push(msgObj);
    await chat.save();
    
    io.emit('new_chat_message', { requestId: activeRequestId || 'default', message: msgObj });
    res.status(201).json(chat);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── Camps & Leaderboard Endpoints ─────────────────────────────────────────────
app.get('/api/camps', async (req, res) => {
  try {
    const camps = await Camp.find();
    res.json(camps);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/camps/:id', async (req, res) => {
  try {
    const camp = await Camp.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(camp);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/leaderboard', async (req, res) => {
  try {
    const donors = await User.find({ role: 'donor', status: { $ne: 'Suspended' } })
      .sort({ rewardPoints: -1, totalUnits: -1 })
      .limit(10)
      .select('name bloodType totalUnits rewardPoints avatarUrl badges');
      
    const leaderboard = donors.map((d, index) => ({
      rank: index + 1,
      name: d.name,
      bloodType: d.bloodType,
      totalUnits: d.totalUnits || 0,
      points: d.rewardPoints || 0,
      badge: d.badges?.[0] || (index === 0 ? 'military_tech' : index === 1 ? 'star' : 'shield'),
      avatarUrl: d.avatarUrl || `https://i.pravatar.cc/150?u=${index + 1}`
    }));

    res.json(leaderboard);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// ─── Database Connect & Server Start ───────────────────────────────────────────
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    server.listen(PORT, () => {
      console.log(`LifeLink Real-Time Server running on port ${PORT}`);
    });
  })
  .catch(err => console.error('MongoDB connection error:', err));
