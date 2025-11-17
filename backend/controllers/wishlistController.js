const Wishlist = require('../models/Wishlist');
const Event = require('../models/Event');

exports.getWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const events = await Wishlist.getUserWishlistEvents(userId);
    res.json({
      success: true,
      events
    });
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wishlist',
      error: error.message
    });
  }
};

exports.getWishlistIds = async (req, res) => {
  try {
    const userId = req.user.id;
    const ids = await Wishlist.getUserWishlistIds(userId);
    res.json({
      success: true,
      eventIds: ids
    });
  } catch (error) {
    console.error('Get wishlist ids error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch wishlist ids',
      error: error.message
    });
  }
};

exports.addToWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { eventId } = req.params;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }

    await Wishlist.add(userId, eventId);
    res.status(201).json({
      success: true,
      message: 'Event added to wishlist'
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add event to wishlist',
      error: error.message
    });
  }
};

exports.removeFromWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { eventId } = req.params;

    await Wishlist.remove(userId, eventId);
    res.json({
      success: true,
      message: 'Event removed from wishlist'
    });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to remove event from wishlist',
      error: error.message
    });
  }
};

exports.checkInWishlist = async (req, res) => {
  try {
    const userId = req.user.id;
    const { eventId } = req.params;

    const inWishlist = await Wishlist.isInWishlist(userId, eventId);
    res.json({
      success: true,
      inWishlist
    });
  } catch (error) {
    console.error('Check wishlist error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check wishlist',
      error: error.message
    });
  }
};
