const express = require('express');
const router = express.Router();
const { addMenuItem, updateMenuItem, deleteMenuItem, getMenuByChef, getMyMenu } = require('../controllers/menuController');
const { authenticate, requireRole } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/mine', authenticate, requireRole('chef'), getMyMenu);
router.get('/:chefId', getMenuByChef);
router.post('/', authenticate, requireRole('chef'), upload.single('image'), addMenuItem);
router.put('/:id', authenticate, requireRole('chef'), upload.single('image'), updateMenuItem);
router.delete('/:id', authenticate, requireRole('chef'), deleteMenuItem);

module.exports = router;
