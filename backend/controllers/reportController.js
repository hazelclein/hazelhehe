const Report = require('../models/Report');
const User = require('../models/User');

class ReportController {
  // Create a new report
  static async create(req, res) {
    try {
      const { event_id, reason, description } = req.body;
      const user = req.user;

      if (!event_id || !reason) {
        return res.status(400).json({ 
          success: false, 
          message: 'Event ID and reason are required' 
        });
      }

      // Get full user information to access full_name and username
      const fullUser = await User.findById(user.id);
      
      const reportData = {
        event_id,
        user_id: user.id,
        reason,
        description: description || '',
        reporter_name: fullUser?.full_name || fullUser?.username || user.email.split('@')[0] || `User ${user.id}`,
        reporter_email: user.email
      };

      const report = await Report.create(reportData);
      res.status(201).json({ 
        success: true, 
        message: 'Report submitted successfully',
        data: report
      });
    } catch (error) {
      console.error('Error creating report:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to submit report',
        error: error.message
      });
    }
  }

  // Get all reports (admin only)
  static async getAll(req, res) {
    try {
      const reports = await Report.getAll();
      res.json({ 
        success: true, 
        data: reports 
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch reports',
        error: error.message
      });
    }
  }

  // Get report by ID (admin only)
  static async getById(req, res) {
    try {
      const { id } = req.params;
      const report = await Report.getById(id);
      
      if (!report) {
        return res.status(404).json({ 
          success: false, 
          message: 'Report not found' 
        });
      }

      res.json({ 
        success: true, 
        data: report 
      });
    } catch (error) {
      console.error('Error fetching report:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to fetch report',
        error: error.message
      });
    }
  }

  // Update report status (admin only)
  static async update(req, res) {
    try {
      const { id } = req.params;
      const { status, admin_notes } = req.body;

      // Validate status
      const validStatuses = ['pending', 'reviewed', 'resolved', 'dismissed'];
      if (status && !validStatuses.includes(status)) {
        return res.status(400).json({ 
          success: false, 
          message: 'Invalid status value' 
        });
      }

      const updateData = {};
      if (status) updateData.status = status;
      if (admin_notes !== undefined) updateData.admin_notes = admin_notes;

      const report = await Report.update(id, updateData);
      res.json({ 
        success: true, 
        message: 'Report updated successfully',
        data: report
      });
    } catch (error) {
      console.error('Error updating report:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to update report',
        error: error.message
      });
    }
  }

  // Delete report (admin only)
  static async delete(req, res) {
    try {
      const { id } = req.params;
      await Report.delete(id);
      res.json({ 
        success: true, 
        message: 'Report deleted successfully'
      });
    } catch (error) {
      console.error('Error deleting report:', error);
      res.status(500).json({ 
        success: false, 
        message: 'Failed to delete report',
        error: error.message
      });
    }
  }
}

module.exports = ReportController;