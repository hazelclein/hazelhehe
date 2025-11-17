const db = require('../config/database');

const organizerController = {
  // Register as organizer
  register: async (req, res) => {
    const userId = req.user.id;
    const {
      organizationName,
      organizationType,
      phone,
      address,
      city,
      country,
      website,
      description,
      taxId,
      businessLicense,
      socialMedia,
      contactPerson,
      contactEmail,
      contactPhone
    } = req.body;

    // Validation - all required fields
    if (!organizationName || !organizationType || !phone || !address || !city || !country ||
        !contactPerson || !contactEmail || !contactPhone) {
      return res.status(400).json({ 
        message: 'All fields marked with * are required' 
      });
    }

    // Additional validation for email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(contactEmail)) {
      return res.status(400).json({ 
        message: 'Please enter a valid email address for contact email' 
      });
    }

    try {
      const [existingProfile] = await db.query(
        'SELECT * FROM organizer_profiles WHERE user_id = ?',
        [userId]
      );

      if (existingProfile.length > 0) {
        return res.status(400).json({ message: 'You are already registered as an organizer' });
      }

      // Insert organizer profile
      await db.query(
        `INSERT INTO organizer_profiles 
        (user_id, organization_name, organization_type, phone, address, city, country, website, description, tax_id, business_license, social_media, contact_person, contact_email, contact_phone) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [userId, organizationName, organizationType, phone, address, city, country, website, description, taxId, businessLicense, JSON.stringify(socialMedia || {}), contactPerson, contactEmail, contactPhone]
      );

      // Update user role to organizer
      await db.query(
        'UPDATE users SET role = ? WHERE id = ?',
        ['organizer', userId]
      );

      res.status(201).json({
        message: 'Successfully registered as organizer',
        success: true
      });
    } catch (error) {
      console.error('Organizer registration error:', error);
      // More specific error messages
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({ message: 'An organizer profile with this information already exists' });
      }
      res.status(500).json({ message: 'Server error during registration: ' + error.message });
    }
  },

  // Get organizer profile
  getProfile: async (req, res) => {
    const userId = req.user.id;

    try {
      const [profile] = await db.query(
        `SELECT op.*, u.username, u.email, u.full_name 
         FROM organizer_profiles op
         JOIN users u ON op.user_id = u.id
         WHERE op.user_id = ?`,
        [userId]
      );

      if (profile.length === 0) {
        return res.status(404).json({ message: 'Organizer profile not found' });
      }

      res.json(profile[0]);
    } catch (error) {
      console.error('Get profile error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  },

  // Get organizer profile by user ID (for admin use)
  getProfileById: async (req, res) => {
    const { userId } = req.params;

    try {
      const [profile] = await db.query(
        `SELECT op.*, u.username, u.email, u.full_name 
         FROM organizer_profiles op
         JOIN users u ON op.user_id = u.id
         WHERE op.user_id = ?`,
        [userId]
      );

      if (profile.length === 0) {
        return res.status(404).json({ message: 'Organizer profile not found' });
      }

      res.json(profile[0]);
    } catch (error) {
      console.error('Get profile by ID error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  },

  // Update organizer profile
  updateProfile: async (req, res) => {
    const userId = req.user.id;
    const {
      organizationName,
      organizationType,
      phone,
      address,
      city,
      country,
      website,
      description,
      taxId,
      businessLicense,
      socialMedia,
      contactPerson,
      contactEmail,
      contactPhone
    } = req.body;

    try {
      await db.query(
        `UPDATE organizer_profiles 
         SET organization_name = ?, organization_type = ?, phone = ?, 
             address = ?, city = ?, country = ?, website = ?, description = ?,
             tax_id = ?, business_license = ?, social_media = ?,
             contact_person = ?, contact_email = ?, contact_phone = ?
         WHERE user_id = ?`,
        [organizationName, organizationType, phone, address, city, country, website, description, taxId, businessLicense, JSON.stringify(socialMedia || {}), contactPerson, contactEmail, contactPhone, userId]
      );

      res.json({ message: 'Profile updated successfully' });
    } catch (error) {
      console.error('Update profile error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  },

  // Get organizer's events
  getOrganizerEvents: async (req, res) => {
    const userId = req.user.id;

    try {
      const [events] = await db.query(
        'SELECT * FROM events WHERE organizer_id = ? ORDER BY created_at DESC',
        [userId]
      );

      res.json(events);
    } catch (error) {
      console.error('Get organizer events error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  },

  // Create event
  createEvent: async (req, res) => {
    const userId = req.user.id;
    const {
      title,
      description,
      category,
      date,
      time,
      location,
      image,
      price,
      featured,
      currency,
      ticket_prices
    } = req.body;

    // Validation
    if (!title || !description || !category || !date || !time || !location) {
      return res.status(400).json({ 
        message: 'Title, description, category, date, time, and location are required' 
      });
    }

    try {
      // Process image - handle Base64 strings properly
      let processedImage = image;
      
      // If image is a Base64 string, check its size and handle appropriately
      if (image && image.startsWith('data:image')) {
        // For very large Base64 images, use a placeholder to avoid packet size issues
        if (image.length > 50000) { // If Base64 string is very long (> ~37KB)
          processedImage = 'https://via.placeholder.com/300x200?text=Event+Image';
          console.log('Large image detected, using placeholder to avoid packet size issues');
        } else {
          // For smaller Base64 images, we can store them, but warn about inefficiency
          console.log('Storing Base64 image directly (not recommended for production)');
        }
      }

      // Insert event with attendees count set to 0 (will be managed automatically)
      const [result] = await db.query(
        `INSERT INTO events 
        (title, description, category, date, time, location, image, price, attendees, featured, currency, ticket_prices, organizer_id) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [title, description, category, date, time, location, processedImage, price, 0, featured || false, currency || 'USD', JSON.stringify(ticket_prices || {}), userId]
      );

      const eventId = result.insertId;
      
      // Get the created event
      const [events] = await db.query('SELECT * FROM events WHERE id = ?', [eventId]);
      
      res.status(201).json({
        message: 'Event created successfully',
        event: events[0]
      });
    } catch (error) {
      console.error('Create event error:', error);
      
      // Handle specific MySQL errors
      if (error.code === 'ER_NET_PACKET_TOO_LARGE') {
        return res.status(400).json({ 
          message: 'Image file too large. Please use a smaller image (under 100KB) or upload without an image.' 
        });
      }
      
      // Handle connection errors
      if (error.code === 'ECONNRESET' || error.code === 'ECONNREFUSED') {
        return res.status(500).json({ 
          message: 'Database connection error. Please try again.' 
        });
      }
      
      res.status(500).json({ message: 'Server error: ' + error.message });
    }
  },

  // Update event
  updateEvent: async (req, res) => {
    const userId = req.user.id;
    const eventId = req.params.id;
    const {
      title,
      description,
      category,
      date,
      time,
      location,
      image,
      price,
      featured,
      currency,
      ticket_prices
    } = req.body;

    try {
      // Check if event belongs to organizer
      const [events] = await db.query(
        'SELECT * FROM events WHERE id = ? AND organizer_id = ?',
        [eventId, userId]
      );

      if (events.length === 0) {
        return res.status(404).json({ message: 'Event not found or you do not have permission to edit this event' });
      }

      // Process image - handle Base64 strings properly
      let processedImage = image;
      
      // If image is a Base64 string, check its size and handle appropriately
      if (image && image.startsWith('data:image')) {
        // For very large Base64 images, use a placeholder to avoid packet size issues
        if (image.length > 50000) { // If Base64 string is very long (> ~37KB)
          processedImage = 'https://via.placeholder.com/300x200?text=Event+Image';
          console.log('Large image detected, using placeholder to avoid packet size issues');
        } else {
          // For smaller Base64 images, we can store them, but warn about inefficiency
          console.log('Storing Base64 image directly (not recommended for production)');
        }
      }

      // Update event (excluding attendees field which is managed automatically)
      await db.query(
        `UPDATE events 
         SET title = ?, description = ?, category = ?, date = ?, time = ?, location = ?, 
             image = ?, price = ?, featured = ?, currency = ?, ticket_prices = ?
         WHERE id = ?`,
        [title, description, category, date, time, location, processedImage, price, featured || false, currency || 'USD', JSON.stringify(ticket_prices || {}), eventId]
      );

      // Get the updated event
      const [updatedEvents] = await db.query('SELECT * FROM events WHERE id = ?', [eventId]);
      
      res.json({
        message: 'Event updated successfully',
        event: updatedEvents[0]
      });
    } catch (error) {
      console.error('Update event error:', error);
      
      // Handle specific MySQL errors
      if (error.code === 'ER_NET_PACKET_TOO_LARGE') {
        return res.status(400).json({ 
          message: 'Image file too large. Please use a smaller image (under 100KB).' 
        });
      }
      
      // Handle connection errors
      if (error.code === 'ECONNRESET' || error.code === 'ECONNREFUSED') {
        return res.status(500).json({ 
          message: 'Database connection error. Please try again.' 
        });
      }
      
      res.status(500).json({ message: 'Server error: ' + error.message });
    }
  },

  // Delete event
  deleteEvent: async (req, res) => {
    const userId = req.user.id;
    const eventId = req.params.id;

    try {
      // Check if event belongs to organizer
      const [events] = await db.query(
        'SELECT * FROM events WHERE id = ? AND organizer_id = ?',
        [eventId, userId]
      );

      if (events.length === 0) {
        return res.status(404).json({ message: 'Event not found or you do not have permission to delete this event' });
      }

      // Delete event
      await db.query('DELETE FROM events WHERE id = ?', [eventId]);

      res.json({ message: 'Event deleted successfully' });
    } catch (error) {
      console.error('Delete event error:', error);
      
      // Handle connection errors
      if (error.code === 'ECONNRESET' || error.code === 'ECONNREFUSED') {
        return res.status(500).json({ 
          message: 'Database connection error. Please try again.' 
        });
      }
      
      res.status(500).json({ message: 'Server error: ' + error.message });
    }
  }
};

module.exports = organizerController;