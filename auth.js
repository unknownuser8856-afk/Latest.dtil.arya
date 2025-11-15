const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

router.post('/register',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty(),
  async (req, res) => {
    const errors = validationResult(req); if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, email, password } = req.body;
    try {
      const existing = await User.findOne({ email });
      if (existing) return res.status(400).json({ message: 'Email already in use' });
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(password, salt);
      const initials = name.split(' ').map(s => s[0]).slice(0,2).join('').toUpperCase();
      const user = new User({ name, email, passwordHash: hash, initials, credits: 50 });
      await user.save();
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
      res.json({ token, user: { id: user._id, name: user.name, email: user.email, credits: user.credits, initials: user.initials } });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
  });

router.post('/login',
  body('email').isEmail(),
  body('password').exists(),
  async (req, res) => {
    const { email, password } = req.body;
    try {
      const user = await User.findOne({ email });
      if (!user) return res.status(400).json({ message: 'Invalid credentials' });
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return res.status(400).json({ message: 'Invalid credentials' });
      const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
      res.json({ token, user: { id: user._id, name: user.name, email: user.email, credits: user.credits, initials: user.initials } });
    } catch (err) { console.error(err); res.status(500).json({ message: 'Server error' }); }
  });

module.exports = router;
