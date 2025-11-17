const Booking = require('../models/Booking');

// Get bookings by event ID
exports.getBookingsByEventId = async (req, res) => {
  try {
    const { eventId } = req.params;
    const bookings = await Booking.getByEventId(eventId);
    
    res.json({
      success: true,
      bookings: bookings,
      count: bookings.length
    });
  } catch (error) {
    console.error('Get bookings by event ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

// Get bookings by user ID
exports.getBookingsByUserId = async (req, res) => {
  try {
    const { userId } = req.params;
    const bookings = await Booking.getByUserId(userId);
    
    res.json({
      success: true,
      bookings: bookings,
      count: bookings.length
    });
  } catch (error) {
    console.error('Get bookings by user ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

// Get bookings by organizer ID
exports.getBookingsByOrganizerId = async (req, res) => {
  try {
    const { organizerId } = req.params;
    const bookings = await Booking.getByOrganizerId(organizerId);
    
    res.json({
      success: true,
      bookings: bookings,
      count: bookings.length
    });
  } catch (error) {
    console.error('Get bookings by organizer ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch bookings',
      error: error.message
    });
  }
};

// Create booking (for payment success)
exports.createBooking = async (req, res) => {
  try {
    const bookingData = req.body;
    
    // Validation
    if (!bookingData.user_id || !bookingData.event_id || !bookingData.ticket_type || !bookingData.quantity) {
      return res.status(400).json({
        success: false,
        message: 'User ID, Event ID, Ticket Type, and Quantity are required'
      });
    }
    
    const newBooking = await Booking.create(bookingData);
    
    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      booking: newBooking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message
    });
  }
};