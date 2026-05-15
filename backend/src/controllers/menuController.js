const pool = require('../config/db');

const addMenuItem = async (req, res) => {
  const { item_name, description, price, category, is_available } = req.body;
  const userId = req.user.id;

  if (!item_name || !price) {
    return res.status(400).json({ error: 'Item name and price are required' });
  }

  try {
    // Get chef id for this user
    const chefResult = await pool.query('SELECT id FROM chefs WHERE user_id = $1', [userId]);
    if (chefResult.rows.length === 0) return res.status(404).json({ error: 'Chef profile not found' });

    const chefId = chefResult.rows[0].id;
    const imageUrl = req.file ? req.file.path : req.body.image_url || null;

    const result = await pool.query(
      `INSERT INTO menus (chef_id, item_name, description, price, image_url, category, is_available)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [chefId, item_name, description, parseFloat(price), imageUrl, category || 'Main Course', is_available !== false]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('AddMenuItem error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateMenuItem = async (req, res) => {
  const { id } = req.params;
  const { item_name, description, price, category, is_available } = req.body;
  const userId = req.user.id;

  try {
    // Verify ownership
    const ownerCheck = await pool.query(
      `SELECT m.id FROM menus m JOIN chefs c ON m.chef_id = c.id WHERE m.id = $1 AND c.user_id = $2`,
      [id, userId]
    );
    if (ownerCheck.rows.length === 0) return res.status(403).json({ error: 'Not authorized or item not found' });

    const imageUrl = req.file ? req.file.path : req.body.image_url;

    const result = await pool.query(
      `UPDATE menus SET item_name = COALESCE($1, item_name), description = COALESCE($2, description),
       price = COALESCE($3, price), category = COALESCE($4, category),
       is_available = COALESCE($5, is_available), image_url = COALESCE($6, image_url)
       WHERE id = $7 RETURNING *`,
      [item_name, description, price ? parseFloat(price) : null, category, is_available, imageUrl, id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error('UpdateMenuItem error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const deleteMenuItem = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    const ownerCheck = await pool.query(
      `SELECT m.id FROM menus m JOIN chefs c ON m.chef_id = c.id WHERE m.id = $1 AND c.user_id = $2`,
      [id, userId]
    );
    if (ownerCheck.rows.length === 0) return res.status(403).json({ error: 'Not authorized or item not found' });

    await pool.query('DELETE FROM menus WHERE id = $1', [id]);
    res.json({ message: 'Menu item deleted successfully' });
  } catch (err) {
    console.error('DeleteMenuItem error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getMenuByChef = async (req, res) => {
  const { chefId } = req.params;
  try {
    const result = await pool.query(
      'SELECT * FROM menus WHERE chef_id = $1 AND is_available = true ORDER BY category, id',
      [chefId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GetMenuByChef error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getMyMenu = async (req, res) => {
  const userId = req.user.id;
  try {
    const chefResult = await pool.query('SELECT id FROM chefs WHERE user_id = $1', [userId]);
    if (chefResult.rows.length === 0) return res.status(404).json({ error: 'Chef profile not found' });

    const result = await pool.query(
      'SELECT * FROM menus WHERE chef_id = $1 ORDER BY category, id',
      [chefResult.rows[0].id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GetMyMenu error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { addMenuItem, updateMenuItem, deleteMenuItem, getMenuByChef, getMyMenu };
