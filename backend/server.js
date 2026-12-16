require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Request = require('./models/Request');
const Delegation = require('./models/Delegation');

const app = express();
const PORT = process.env.PORT || 5000;

// 1. Middleware (CORS before routes)
app.use(cors());
app.use(express.json());

// Root Health Check Route
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Smart Approval System Backend is running!' });
});

// 2. JWT & Role Middleware
const auth = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'No token provided' });
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Access denied for role: ' + req.user.role });
  }
  next();
};

// 3. Auth Routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashedPassword, role });
    res.status(201).json({ message: 'Registered successfully', user: { id: user._id, name: user.name, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: 'Invalid email or password' });
    }
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 4. User List for Manager Delegation Dropdown
app.get('/api/users/delegates', auth, requireRole('MANAGER'), async (req, res) => {
  const delegates = await User.find({ role: 'DELEGATE' }).select('-password');
  res.json(delegates);
});

// 5. Delegation Management (MANAGER)
app.post('/api/delegations', auth, requireRole('MANAGER'), async (req, res) => {
  try {
    const { delegateId, isActive, endDate } = req.body;
    const delegation = await Delegation.findOneAndUpdate(
      { manager: req.user.id, delegate: delegateId },
      { isActive, startDate: new Date(), endDate: endDate || null },
      { upsert: true, new: true }
    );
    res.json(delegation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 6. Request Management (REQUESTER, MANAGER, DELEGATE)
app.post('/api/requests', auth, requireRole('REQUESTER'), async (req, res) => {
  try {
    const { title, description } = req.body;
    const newReq = await Request.create({ title, description, requester: req.user.id });
    res.status(201).json(newReq);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

app.get('/api/requests/my', auth, requireRole('REQUESTER'), async (req, res) => {
  const myReqs = await Request.find({ requester: req.user.id }).sort({ createdAt: -1 });
  res.json(myReqs);
});

app.get('/api/requests', auth, requireRole('MANAGER', 'DELEGATE'), async (req, res) => {
  const allReqs = await Request.find().sort({ createdAt: -1 });
  res.json(allReqs);
});

// 7. Approval Action + CRITICAL BUSINESS RULE
app.patch('/api/requests/:id/status', auth, requireRole('MANAGER', 'DELEGATE'), async (req, res) => {
  try {
    const { status } = req.body;

    // Enforce Critical Business Rule for DELEGATE
    if (req.user.role === 'DELEGATE') {
      const activeDelegation = await Delegation.findOne({ delegate: req.user.id, isActive: true });
      const now = new Date();
      const isExpired = activeDelegation?.endDate && now > new Date(activeDelegation.endDate);

      if (!activeDelegation || isExpired) {
        return res.status(403).json({
          message: 'Rejected: Approval attempt outside an active delegation window.'
        });
      }
    }

    const updated = await Request.findByIdAndUpdate(
      req.params.id,
      { status, reviewedBy: req.user.id },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 8. Connect to MongoDB & Start Server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server listening at http://localhost:${PORT}`));
  })
  .catch((err) => console.error('MongoDB connection error:', err.message));
