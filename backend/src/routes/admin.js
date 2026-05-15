const express = require('express');
const router = express.Router();
const { getAllUsers, getAllChefs, getStats } = require('../controllers/adminController');
const { authenticate, requireRole } = require('../middleware/auth');

router.get('/users', authenticate, requireRole('admin'), getAllUsers);
router.get('/chefs', authenticate, requireRole('admin'), getAllChefs);
router.get('/stats', authenticate, requireRole('admin'), getStats);

module.exports = router;
