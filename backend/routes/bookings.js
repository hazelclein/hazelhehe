const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const Booking = require('../models/Booking');
const { authenticateToken, isAdmin, isOrganizer } = require('../middleware/auth');

// Get bookings by event ID (organizer and admin only)
router.get('/event/:eventId', authenticateToken, bookingController.getBookingsByEventId);

// Get bookings by user ID (admin only)
router.get('/user/:userId', authenticateToken, isAdmin, bookingController.getBookingsByUserId);

// Get current user's bookings (user can get their own bookings)
router.get('/my-bookings', authenticateToken, async (req, res) => {
  try {
    const bookings = await Booking.getByUserId(req.user.id);
    
    res.json({
      success: true,
      bookings: bookings,
      count: bookings.length
    });
  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
});

// Get bookings by organizer ID (admin only)
router.get('/organizer/:organizerId', authenticateToken, isAdmin, bookingController.getBookingsByOrganizerId);

// Create booking (for payment success)
router.post('/', bookingController.createBooking);

module.exports = router;