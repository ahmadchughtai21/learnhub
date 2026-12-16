const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const errors = [];

    if (!name || !String(name).trim()) errors.push('Name is required');
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      errors.push('A valid email is required');
    }
    if (!password || String(password).length < 6) {
      errors.push('Password must be at least 6 characters');
    }
    if (role && !['student', 'instructor'].includes(role)) {
      errors.push('Role must be student or instructor');
    }
    if (errors.length) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const userCount = await User.estimatedDocumentCount();
    const assignedRole = userCount === 0 ? 'admin' : role || 'student';

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role: assignedRole,
    });

    return res.status(201).json({ token: signToken(user._id), user: formatUser(user) });
  } catch (error) {
    return next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');

    if (!user || !(await user.matchPassword(String(password)))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    return res.json({ token: signToken(user._id), user: formatUser(user) });
  } catch (error) {
    return next(error);
  }
};

const getMe = async (req, res) => res.json({ user: formatUser(req.user) });

module.exports = { register, login, getMe };
