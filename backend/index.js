require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const SECRET = process.env.JWT_SECRET || 'sdkuhiunihi87834nj23bhgvh2kj2j';

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/event_booking';
mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error', err));

// Mongoose models
const { Schema } = mongoose;

const userSchema = new Schema({
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, default: 'user' }
}, { timestamps: true });

const eventSchema = new Schema({
  title: String,
  description: String,
  date: Date,
  venue: String,
  location: String,
  price: Number,
  seats: Number
}, { timestamps: true });

const bookingSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User' },
  eventId: { type: Schema.Types.ObjectId, ref: 'Event' },
  status: { type: String, default: 'confirmed' }
}, { timestamps: true });

// Prevent a user from booking the same event multiple times at the DB level
bookingSchema.index({ userId: 1, eventId: 1 }, { unique: true });

const User = mongoose.model('User', userSchema);
const Event = mongoose.model('Event', eventSchema);
const Booking = mongoose.model('Booking', bookingSchema);

function generateToken(user) {
  return jwt.sign({ id: user._id.toString(), email: user.email, role: user.role }, SECRET, { expiresIn: '7d' });
}

// Auth middleware
async function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'missing token' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'bad auth' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, SECRET);
    console.log('User authenticated:', payload);
    req.user = payload;
    next();
  } catch (e) {
    res.status(401).json({ error: 'invalid token' });
  }
}

// Admin only middleware
function adminOnly(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'missing user' });
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'admin only' });
  next();
}

// Routes
app.get('/', async (req, res) => {
  res.json({ message: 'Welcome to the Event Booking API' });
});

// Auth
app.post('/auth/register', async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const existing = await User.findOne({ email });
  if (existing) return res.status(400).json({ error: 'user exists' });
  const hash = await bcrypt.hash(password, 8);
  const user = await User.create({ email, password: hash, name });
  const token = generateToken(user);
  res.json({ token });
});

// Login
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ error: 'invalid credentials' });
  const token = generateToken(user);
  res.json({ token });
});

// Get user profile
app.get('/profile', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.id).select('email name role');
  res.json(user);
});

// Events
app.get('/events', async (req, res) => {
  const { date, location } = req.query;
  const filter = {};
  if (location) filter.location = new RegExp(`^${String(location)}$`, 'i');
  if (date) {
    const d = new Date(String(date));
    const next = new Date(d);
    next.setDate(d.getDate() + 1);
    filter.date = { $gte: d, $lt: next };
  }
  const list = await Event.find(filter).sort({ date: 1 });
  res.json(list);
});

app.get('/events/:id', async (req, res) => {
  const ev = await Event.findById(req.params.id);
  if (!ev) return res.status(404).json({ error: 'not found' });
  res.json(ev);
});

app.post('/events', authMiddleware, adminOnly, async (req, res) => {
  const ev = await Event.create(req.body);
  res.json(ev);
});

app.put('/events/:id', authMiddleware, adminOnly, async (req, res) => {
  const ev = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(ev);
});

app.delete('/events/:id', authMiddleware, adminOnly, async (req, res) => {
  await Event.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Booking: use atomic update to decrement seats and create booking if seats > 0
app.post('/events/:id/book', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const eventId = req.params.id;

  // Prevent duplicate booking: check if user already has a booking
  const existing = await Booking.findOne({ userId, eventId });
  if (existing) return res.status(409).json({ error: 'user already booked this event' });

  // Atomically decrement seats only if seats > 0
  const ev = await Event.findOneAndUpdate({ _id: eventId, seats: { $gt: 0 } }, { $inc: { seats: -1 } }, { new: true });
  if (!ev) return res.status(400).json({ error: 'sold out or not found' });

  try {
    const booking = await Booking.create({ userId, eventId, status: 'confirmed' });
    const populated = await Booking.findById(booking._id).populate('eventId').populate('userId');
    return res.json({ id: populated.id, status: populated.status, createdAt: populated.createdAt, event: populated.eventId, user: populated.userId });
  } catch (err) {
    // If duplicate key error (race condition where another booking was created), revert seats and inform client
    if (err && err.code === 11000) {
      // increment seats back
      await Event.findByIdAndUpdate(eventId, { $inc: { seats: 1 } });
      return res.status(409).json({ error: 'Already booked this event' });
    }
    // other errors
    console.error('Booking creation error:', err);
    // attempt rollback of seats to the previous state
    await Event.findByIdAndUpdate(eventId, { $inc: { seats: 1 } });
    return res.status(500).json({ error: 'booking failed' });
  }
});

app.get('/my-bookings', authMiddleware, async (req, res) => {
  const list = await Booking.find({ userId: req.user.id }).populate('eventId');
  res.json(list.map(b => ({ ...b.toObject(), event: b.eventId })));
});

// Admin: manage bookings
app.get('/admin/bookings', authMiddleware, adminOnly, async (req, res) => {
  const all = await Booking.find().populate('eventId').populate('userId');
  res.json(all);
});

app.put('/admin/bookings/:id', authMiddleware, adminOnly, async (req, res) => {
  const b = await Booking.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(b);
});

app.get('/admin/users', authMiddleware, adminOnly, async (req, res) => {
  const users = await User.find().lean();
  res.json(users);
});

const port = process.env.PORT || 8001;
const host = process.env.HOST || '0.0.0.0';
// Bind explicitly to 0.0.0.0 so container exposes the port to the host network
app.listen(port, host, () => console.log('Server listening on port', host, ':', port));

