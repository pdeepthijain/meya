const pool = require('../config/db');

const getAllChefs = async (req, res) => {
  const { city, search } = req.query;

  try {
    let query = `
      SELECT c.*, u.name, u.email, u.phone
      FROM chefs c
      JOIN users u ON c.user_id = u.id
      WHERE c.is_active = true
    `;
    const params = [];

    if (city) {
      params.push(`%${city}%`);
      query += ` AND c.city ILIKE $${params.length}`;
    }
    if (search) {
      params.push(`%${search}%`);
      query += ` AND (u.name ILIKE $${params.length} OR c.speciality ILIKE $${params.length} OR c.location ILIKE $${params.length})`;
    }

    query += ' ORDER BY c.rating DESC, c.id DESC';

    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    console.error('GetAllChefs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getChefById = async (req, res) => {
  const { id } = req.params;
  try {
    const chefResult = await pool.query(
      `SELECT c.*, u.name, u.email, u.phone
       FROM chefs c JOIN users u ON c.user_id = u.id
       WHERE c.id = $1`,
      [id]
    );
    if (chefResult.rows.length === 0) return res.status(404).json({ error: 'Chef not found' });

    const menuResult = await pool.query(
      'SELECT * FROM menus WHERE chef_id = $1 AND is_available = true ORDER BY category, id',
      [id]
    );

    res.json({ chef: chefResult.rows[0], menu: menuResult.rows });
  } catch (err) {
    console.error('GetChefById error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateChefProfile = async (req, res) => {
  const { bio, location, city, speciality, avatar_url } = req.body;
  const userId = req.user.id;

  try {
    const imageUrl = req.file ? req.file.path : avatar_url;

    const result = await pool.query(
      `UPDATE chefs SET bio = $1, location = $2, city = $3, speciality = $4, avatar_url = $5
       WHERE user_id = $6 RETURNING *`,
      [bio, location, city, speciality, imageUrl, userId]
    );

    if (result.rows.length === 0) return res.status(404).json({ error: 'Chef profile not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('UpdateChefProfile error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getChefProfile = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT c.*, u.name, u.email, u.phone
       FROM chefs c JOIN users u ON c.user_id = u.id
       WHERE c.user_id = $1`,
      [userId]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Chef profile not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('GetChefProfile error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { getAllChefs, getChefById, updateChefProfile, getChefProfile };
