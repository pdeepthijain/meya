const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const signup = async (req, res) => {
  const { name, email, phone, password, role = 'customer' } = req.body;

  if (!name || !password || (!email && !phone)) {
    return res.status(400).json({ error: 'Name, password, and email or phone are required' });
  }

  if (!['customer', 'chef'].includes(role)) {
    return res.status(400).json({ error: 'Role must be customer or chef' });
  }

  try {
    // Check if user already exists
    const existing = await pool.query(
      'SELECT id FROM users WHERE email = $1 OR phone = $2',
      [email || null, phone || null]
    );
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'User with this email or phone already exists' });
    }

    const password_hash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, phone, role, created_at`,
      [name, email || null, phone || null, password_hash, role]
    );

    const user = result.rows[0];

    // If role is chef, create a chef profile
    if (role === 'chef') {
      await pool.query(
        'INSERT INTO chefs (user_id) VALUES ($1)',
        [user.id]
      );
    }

    const token = generateToken(user);
    res.status(201).json({ user, token });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const login = async (req, res) => {
  const { email, phone, password } = req.body;

  if (!password || (!email && !phone)) {
    return res.status(400).json({ error: 'Password and email or phone are required' });
  }

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1 OR phone = $2',
      [email || null, phone || null]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const isValid = await bcrypt.compare(password, user.password_hash);

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // If chef, fetch chef profile
    let chefProfile = null;
    if (user.role === 'chef') {
      const chefResult = await pool.query('SELECT * FROM chefs WHERE user_id = $1', [user.id]);
      chefProfile = chefResult.rows[0] || null;
    }

    const { password_hash, ...safeUser } = user;
    const token = generateToken(safeUser);

    res.json({ user: safeUser, chef: chefProfile, token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getMe = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'User not found' });

    const user = result.rows[0];
    let chefProfile = null;

    if (user.role === 'chef') {
      const chefResult = await pool.query('SELECT * FROM chefs WHERE user_id = $1', [user.id]);
      chefProfile = chefResult.rows[0] || null;
    }

    res.json({ user, chef: chefProfile });
  } catch (err) {
    console.error('GetMe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { signup, login, getMe };
