const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { verifyToken, isAdmin } = require('../middleware/auth');

// Public routes
router.get('/', blogController.getPublishedBlogs);
router.get('/featured', blogController.getFeaturedBlogs);
router.get('/:id', blogController.getBlogById);

// Protected routes (authenticated users)
router.use(verifyToken);

// Organizer routes
router.post('/', blogController.createBlog);
router.get('/my-blogs', blogController.getMyBlogs);
router.put('/:id', blogController.updateBlog);
router.delete('/:id', blogController.deleteBlog);

// Admin routes
router.get('/admin/all', isAdmin, blogController.getAllBlogs);

module.exports = router;