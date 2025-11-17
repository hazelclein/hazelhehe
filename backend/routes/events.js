const express = require('express');
const router = express.Router();
const eventController = require('../controllers/eventController');
const { authenticateToken, isAdmin } = require('../middleware/auth');

// Public routes
router.get('/', eventController.getAllEvents);
router.get('/featured', eventController.getFeaturedEvents);
router.get('/category/:category', eventController.getEventsByCategory);
router.get('/organizer/:organizerId', eventController.getEventsByOrganizer);
router.get('/:id', eventController.getEventById);

// Admin only routes
router.post('/', authenticateToken, isAdmin, eventController.createEvent);
router.put('/:id', authenticateToken, isAdmin, eventController.updateEvent);
router.delete('/:id', authenticateToken, isAdmin, eventController.deleteEvent);
router.delete('/organizer/:organizerId', authenticateToken, isAdmin, eventController.deleteEventsByOrganizer);

module.exports = router;