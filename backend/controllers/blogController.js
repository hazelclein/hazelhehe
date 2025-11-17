const Blog = require('../models/Blog');

const blogController = {
  // Create a new blog post
  createBlog: async (req, res) => {
    try {
      const {
        title,
        content,
        excerpt,
        category,
        image,
        published = false,
        featured = false
      } = req.body;

      // Validate required fields
      if (!title || !content) {
        return res.status(400).json({
          success: false,
          message: 'Title and content are required'
        });
      }

      // Get author info from token
      const author_id = req.user.id;
      const author_type = req.user.role === 'admin' ? 'admin' : 'organizer';

      const blogData = {
        title,
        content,
        excerpt: excerpt || content.substring(0, 200) + '...',
        category: category || 'general',
        author_id,
        author_type,
        image: image || '',
        published: published,
        featured: featured
      };

      const newBlog = await Blog.create(blogData);

      res.status(201).json({
        success: true,
        message: 'Blog post created successfully',
        blog: newBlog
      });
    } catch (error) {
      console.error('Create blog error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create blog post',
        error: error.message
      });
    }
  },

  // Get all published blogs (public)
  getPublishedBlogs: async (req, res) => {
    try {
      const blogs = await Blog.getAllPublished();
      res.json({
        success: true,
        blogs
      });
    } catch (error) {
      console.error('Get published blogs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch published blogs',
        error: error.message
      });
    }
  },

  // Get blog by ID (public)
  getBlogById: async (req, res) => {
    try {
      const { id } = req.params;
      const blog = await Blog.getById(id);

      if (!blog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found'
        });
      }

      // Check if blog is published or if user is authorized to view it
      if (!blog.published && (!req.user || (req.user.role !== 'admin' && req.user.id !== blog.author_id))) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to view this blog post'
        });
      }

      res.json({
        success: true,
        blog
      });
    } catch (error) {
      console.error('Get blog by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch blog post',
        error: error.message
      });
    }
  },

  // Get blogs by author (for organizer)
  getMyBlogs: async (req, res) => {
    try {
      const author_id = req.user.id;
      const blogs = await Blog.getByAuthor(author_id);

      res.json({
        success: true,
        blogs
      });
    } catch (error) {
      console.error('Get my blogs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch your blog posts',
        error: error.message
      });
    }
  },

  // Get all blogs (admin only)
  getAllBlogs: async (req, res) => {
    try {
      // Only admins can get all blogs
      if (req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin only.'
        });
      }

      const blogs = await Blog.getAll();

      res.json({
        success: true,
        blogs
      });
    } catch (error) {
      console.error('Get all blogs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch all blog posts',
        error: error.message
      });
    }
  },

  // Update blog
  updateBlog: async (req, res) => {
    try {
      const { id } = req.params;
      const {
        title,
        content,
        excerpt,
        category,
        image,
        published,
        featured
      } = req.body;

      // Get the existing blog
      const existingBlog = await Blog.getById(id);
      if (!existingBlog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found'
        });
      }

      // Check authorization
      if (req.user.role !== 'admin' && req.user.id !== existingBlog.author_id) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to update this blog post'
        });
      }

      const blogData = {};
      if (title !== undefined) blogData.title = title;
      if (content !== undefined) blogData.content = content;
      if (excerpt !== undefined) blogData.excerpt = excerpt;
      if (category !== undefined) blogData.category = category;
      if (image !== undefined) blogData.image = image;
      if (published !== undefined) blogData.published = published;
      if (featured !== undefined) blogData.featured = featured;

      const result = await Blog.update(id, blogData);

      if (result.affectedRows === 0) {
        return res.status(400).json({
          success: false,
          message: 'No changes were made to the blog post'
        });
      }

      const updatedBlog = await Blog.getById(id);

      res.json({
        success: true,
        message: 'Blog post updated successfully',
        blog: updatedBlog
      });
    } catch (error) {
      console.error('Update blog error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update blog post',
        error: error.message
      });
    }
  },

  // Delete blog
  deleteBlog: async (req, res) => {
    try {
      const { id } = req.params;

      // Get the existing blog
      const existingBlog = await Blog.getById(id);
      if (!existingBlog) {
        return res.status(404).json({
          success: false,
          message: 'Blog post not found'
        });
      }

      // Check authorization
      if (req.user.role !== 'admin' && req.user.id !== existingBlog.author_id) {
        return res.status(403).json({
          success: false,
          message: 'You are not authorized to delete this blog post'
        });
      }

      const result = await Blog.delete(id);

      if (result.affectedRows === 0) {
        return res.status(400).json({
          success: false,
          message: 'Failed to delete blog post'
        });
      }

      res.json({
        success: true,
        message: 'Blog post deleted successfully'
      });
    } catch (error) {
      console.error('Delete blog error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete blog post',
        error: error.message
      });
    }
  },

  // Get featured blogs
  getFeaturedBlogs: async (req, res) => {
    try {
      const blogs = await Blog.getFeatured();
      res.json({
        success: true,
        blogs
      });
    } catch (error) {
      console.error('Get featured blogs error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch featured blogs',
        error: error.message
      });
    }
  }
};

module.exports = blogController;