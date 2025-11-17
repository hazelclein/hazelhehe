const express = require('express');
const router = express.Router();
const wishlistController = require('../controllers/wishlistController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, wishlistController.getWishlist);
router.get('/ids', authenticateToken, wishlistController.getWishlistIds);
router.get('/check/:eventId', authenticateToken, wishlistController.checkInWishlist);
router.post('/:eventId', authenticateToken, wishlistController.addToWishlist);
router.delete('/:eventId', authenticateToken, wishlistController.removeFromWishlist);

module.exports = router;
