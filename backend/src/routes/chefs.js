const express = require('express');
const router = express.Router();
const { getAllChefs, getChefById, updateChefProfile, getChefProfile } = require('../controllers/chefController');
const { authenticate, requireRole } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/', getAllChefs);
router.get('/me', authenticate, requireRole('chef'), getChefProfile);
router.get('/:id', getChefById);
router.put('/me', authenticate, requireRole('chef'), upload.single('avatar'), updateChefProfile);

module.exports = router;
