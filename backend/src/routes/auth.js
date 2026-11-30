const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Household = require('../models/Household');
const { signToken, requireAuth } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, mobile, password, role = 'household' } = req.body;
    if (!name || !password || (!email && !mobile)) {
      return res.status(400).json({ error: 'Name, password, and email or mobile are required.' });
    }

    const existing = await User.findOne({
      $or: [
        ...(email ? [{ email: email.toLowerCase().trim() }] : []),
        ...(mobile ? [{ mobile: mobile.trim() }] : []),
      ],
    });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email or mobile already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: email ? email.toLowerCase().trim() : undefined,
      mobile: mobile ? mobile.trim() : undefined,
      passwordHash,
      role: role === 'authority' ? 'authority' : 'household',
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        householdId: user.householdId,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email/mobile and password are required.' });
    }

    const clean = identifier.trim();
    const cleanLower = clean.toLowerCase();
    const altEmail = cleanLower.includes('@octus.demo')
      ? cleanLower.replace('@octus.demo', '@kaval.demo')
      : cleanLower.includes('@kaval.demo')
        ? cleanLower.replace('@kaval.demo', '@octus.demo')
        : cleanLower;

    const user = await User.findOne({
      $or: [
        { email: cleanLower },
        { email: altEmail },
        { mobile: clean }
      ],
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        householdId: user.householdId,
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/demo — quick role sign-in for prototype evaluation
router.post('/demo', async (req, res) => {
  try {
    const { role = 'household' } = req.body;
    const emailOctus = role === 'authority' ? 'authority@octus.demo' : 'resident@octus.demo';
    const emailKaval = role === 'authority' ? 'authority@kaval.demo' : 'resident@kaval.demo';
    const user = await User.findOne({ email: { $in: [emailOctus, emailKaval] } });
    if (!user) {
      return res.status(404).json({ error: 'Demo user not seeded yet.' });
    }

    const token = signToken(user);
    const household = user.householdId ? await Household.findById(user.householdId) : null;
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        householdId: user.householdId,
      },
      household,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// GET /api/auth/me
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.sub).select('-passwordHash');
    if (!user) return res.status(404).json({ error: 'User not found' });
    const household = user.householdId ? await Household.findById(user.householdId) : null;
    return res.json({ user, household });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/change-password — Verify current password before setting new password
router.post('/change-password', requireAuth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current password and new password are required.' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters.' });
    }

    const user = await User.findById(req.user.sub);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const valid = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();
    return res.json({ message: 'Password updated successfully.' });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
