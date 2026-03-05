const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { findByEmail, findById, createUser, findByMatricule } = require('../database/queries/userQueries');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MATRICULE_REGEX = /^[A-Za-z0-9]{6,20}$/;
const SALT_ROUNDS = 12;

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, full_name: user.full_name, matricule_number: user.matricule_number || null },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

async function register(req, res) {
  try {
    const { full_name, email, password, role, matricule_number, department, level } = req.body;

    if (!full_name || !email || !password) {
      return res.status(400).json({ error: 'Full name, email, and password are required.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const userRole = role || 'student';
    if (userRole !== 'student') {
      return res.status(403).json({ error: 'Public registration is for students only.' });
    }

    if (!matricule_number) {
      return res.status(400).json({ error: 'Matricule number is required for student registration.' });
    }
    if (!MATRICULE_REGEX.test(matricule_number)) {
      return res.status(400).json({ error: 'Matricule number must be alphanumeric, 6–20 characters.' });
    }

    const existingEmail = await findByEmail(email);
    if (existingEmail) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const existingMatricule = await findByMatricule(matricule_number);
    if (existingMatricule) {
      return res.status(409).json({ error: 'This matricule number is already registered.' });
    }

    const password_hash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await createUser({
      full_name,
      email: email.toLowerCase(),
      password_hash,
      role: userRole,
      matricule_number,
      department: department || null,
      level: level || null,
    });

    const token = signToken(user);
    return res.status(201).json({ message: 'Account created successfully!', token, user });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Invalid email format.' });
    }

    const user = await findByEmail(email.toLowerCase());
    if (!user) {
      return res.status(401).json({ error: 'No account found with this email.' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    const token = signToken(user);
    const { password_hash, ...safeUser } = user;
    return res.json({ message: 'Login successful!', token, user: safeUser });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
}

async function getProfile(req, res) {
  try {
    const user = await findById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found.' });
    }
    return res.json({ user });
  } catch (err) {
    console.error('Profile error:', err);
    return res.status(500).json({ error: 'Could not retrieve profile.' });
  }
}

module.exports = { register, login, getProfile };
