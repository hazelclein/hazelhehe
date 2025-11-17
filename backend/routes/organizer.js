const express = require('express');
const router = express.Router();
const organizerController = require('../controllers/organizerController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// All routes require authentication
router.use(verifyToken);

// Register as organizer
router.post('/register', organizerController.register);

// Get organizer profile
router.get('/profile', organizerController.getProfile);

// Get organizer profile by ID (admin only)
router.get('/profile/:userId', isAdmin, organizerController.getProfileById);

// Update organizer profile
router.put('/profile', organizerController.updateProfile);

// Get organizer's events
router.get('/events', organizerController.getOrganizerEvents);

// Create event
router.post('/events', organizerController.createEvent);

// Update event
router.put('/events/:id', organizerController.updateEvent);

// Delete event
router.delete('/events/:id', organizerController.deleteEvent);

module.exports = router;