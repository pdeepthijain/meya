const pool = require('../config/db');
require('dotenv').config();

const placeOrder = async (req, res) => {
  const { chef_id, items, total_price, delivery_address, notes } = req.body;
  const userId = req.user.id;

  if (!chef_id || !items || !total_price || !items.length) {
    return res.status(400).json({ error: 'Chef, items, and total price are required' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO orders (user_id, chef_id, items, total_price, delivery_address, notes, payment_status)
       VALUES ($1, $2, $3, $4, $5, $6, 'paid') RETURNING *`,
      [userId, chef_id, JSON.stringify(items), parseFloat(total_price), delivery_address || null, notes || null]
    );
    res.status(201).json({ order: result.rows[0] });
  } catch (err) {
    console.error('PlaceOrder error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getMyOrders = async (req, res) => {
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `SELECT o.*, u.name as customer_name, c_user.name as chef_name
       FROM orders o
       JOIN users u ON o.user_id = u.id
       JOIN chefs c ON o.chef_id = c.id
       JOIN users c_user ON c.user_id = c_user.id
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [userId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GetMyOrders error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getChefOrders = async (req, res) => {
  const userId = req.user.id;
  try {
    const chefResult = await pool.query('SELECT id FROM chefs WHERE user_id = $1', [userId]);
    if (chefResult.rows.length === 0) return res.status(404).json({ error: 'Chef not found' });

    const result = await pool.query(
      `SELECT o.*, u.name as customer_name, u.phone as customer_phone
       FROM orders o JOIN users u ON o.user_id = u.id
       WHERE o.chef_id = $1
       ORDER BY o.created_at DESC`,
      [chefResult.rows[0].id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GetChefOrders error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const userId = req.user.id;
  const validStatuses = ['confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' });

  try {
    const chefResult = await pool.query('SELECT id FROM chefs WHERE user_id = $1', [userId]);
    if (chefResult.rows.length === 0) return res.status(404).json({ error: 'Chef not found' });

    const result = await pool.query(
      `UPDATE orders SET status = $1 WHERE id = $2 AND chef_id = $3 RETURNING *`,
      [status, id, chefResult.rows[0].id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Order not found' });
    res.json(result.rows[0]);
  } catch (err) {
    console.error('UpdateOrderStatus error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, u.name as customer_name, c_user.name as chef_name
       FROM orders o
       JOIN users u ON o.user_id = u.id
       JOIN chefs c ON o.chef_id = c.id
       JOIN users c_user ON c.user_id = c_user.id
       ORDER BY o.created_at DESC LIMIT 100`
    );
    res.json(result.rows);
  } catch (err) {
    console.error('GetAllOrders error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { placeOrder, getMyOrders, getChefOrders, updateOrderStatus, getAllOrders };
