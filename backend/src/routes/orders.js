const express = require('express');
const router = express.Router();
const { placeOrder, getMyOrders, getChefOrders, updateOrderStatus, getAllOrders } = require('../controllers/orderController');
const { authenticate, requireRole } = require('../middleware/auth');

router.post('/', authenticate, placeOrder);
router.get('/my', authenticate, getMyOrders);
router.get('/chef', authenticate, requireRole('chef'), getChefOrders);
router.get('/all', authenticate, requireRole('admin'), getAllOrders);
router.patch('/:id/status', authenticate, requireRole('chef'), updateOrderStatus);

module.exports = router;
