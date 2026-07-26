import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import { 
  User, Request, History, Hospital, AdminData, Notification, Chat, Camp, Leaderboard 
} from './models.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/vitalpulse';

app.use(cors());
app.use(express.json());

// Users
app.get('/api/users/me', async (req, res) => {
  try {
    let user = await User.findOne();
    if (!user) user = {}; // Empty fallback for now
    res.json(user);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/users/me', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate({}, req.body, { new: true, upsert: true });
    res.json(user);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/donors', async (req, res) => {
  try {
    const donors = await User.find({ status: { $exists: true } });
    res.json(donors);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Requests
app.get('/api/requests', async (req, res) => {
  try {
    const requests = await Request.find().sort({ _id: -1 });
    res.json(requests);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/requests', async (req, res) => {
  try {
    const newReq = new Request(req.body);
    await newReq.save();
    res.status(201).json(newReq);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/requests/:id', async (req, res) => {
  try {
    const updated = await Request.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// History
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

// Hospitals
app.get('/api/hospital', async (req, res) => {
  try {
    let hospital = await Hospital.findOne().populate('activeRequests');
    if (!hospital) hospital = {};
    res.json(hospital);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/hospital', async (req, res) => {
  try {
    // Expect activeRequests to be IDs only here if passed
    const hospital = await Hospital.findOneAndUpdate({}, req.body, { new: true, upsert: true }).populate('activeRequests');
    res.json(hospital);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Admin Data
app.get('/api/admin', async (req, res) => {
  try {
    let admin = await AdminData.findOne();
    if (!admin) admin = {};
    res.json(admin);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Notifications
app.get('/api/notifications', async (req, res) => {
  try {
    const notifs = await Notification.find().sort({ _id: -1 }).limit(20);
    res.json(notifs);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/notifications', async (req, res) => {
  try {
    const newNotif = new Notification(req.body);
    await newNotif.save();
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

// Chat
app.get('/api/chat', async (req, res) => {
  try {
    let chat = await Chat.findOne();
    if (!chat) chat = { messages: [] };
    res.json(chat);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/chat/messages', async (req, res) => {
  try {
    let chat = await Chat.findOne();
    if (!chat) chat = new Chat({ messages: [] });
    chat.messages.push(req.body);
    await chat.save();
    res.status(201).json(chat);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

// Camps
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

// Leaderboard
app.get('/api/leaderboard', async (req, res) => {
  try {
    const leaderboard = await Leaderboard.find().sort({ rank: 1 });
    res.json(leaderboard);
  } catch (error) { res.status(500).json({ error: error.message }); }
});


mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch(err => console.error('MongoDB connection error:', err));
