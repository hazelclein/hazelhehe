import React, { useState, useEffect } from 'react';
import './AdminReports.css';
import api, { axiosInstance } from '../services/api';

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedReport, setSelectedReport] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateData, setUpdateData] = useState({ status: '', admin_notes: '' });

  useEffect(() => {
    const currentUser = api.auth.getCurrentUser();
    setUser(currentUser);
    fetchReports();
    
    // Test API connectivity
    testApiConnectivity();
  }, []);

  const testApiConnectivity = async () => {
    try {
      // Simple test to check if API is reachable
      await axiosInstance.get('/reports');
    } catch (error) {
      console.warn('API connectivity test failed:', error);
      // Don't show alert for this test, just log it
    }
  };

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await api.reports.getAll();
      // Handle different response structures
      const reportsData = response.data || response.reports || response;
      setReports(Array.isArray(reportsData) ? reportsData : []);
    } catch (error) {
      console.error('Error fetching reports:', error);
      // More detailed error message
      if (error.response) {
        alert(`Failed to fetch reports: ${error.response.status} - ${error.response.statusText}`);
      } else if (error.request) {
        alert('Failed to fetch reports: No response from server. Please check if the backend is running.');
      } else {
        alert('Failed to fetch reports: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    api.auth.logout();
    window.location.hash = 'admin/login';
  };

  const filteredReports = reports.filter(report => {
    const matchesSearch = 
      (report.event_title && report.event_title.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (report.reporter_username && report.reporter_username.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (report.reason && report.reason.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'pending': return 'admin-badge-pending';
      case 'reviewed': return 'admin-badge-warning';
      case 'resolved': return 'admin-badge-success';
      case 'dismissed': return 'admin-badge-secondary';
      default: return 'admin-badge-secondary';
    }
  };

  const openUpdateModal = (report) => {
    setSelectedReport(report);
    setUpdateData({
      status: report.status || 'pending',
      admin_notes: report.admin_notes || ''
    });
    setShowUpdateModal(true);
  };

  const closeUpdateModal = () => {
    setShowUpdateModal(false);
    setSelectedReport(null);
    setUpdateData({ status: '', admin_notes: '' });
  };

  const handleUpdateReport = async (e) => {
    e.preventDefault();
    
    try {
      await api.reports.update(selectedReport.id, updateData);
      await fetchReports();
      closeUpdateModal();
      alert('Report updated successfully!');
    } catch (error) {
      console.error('Error updating report:', error);
      // More detailed error message
      if (error.response) {
        alert(`Failed to update report: ${error.response.status} - ${error.response.statusText}`);
      } else if (error.request) {
        alert('Failed to update report: No response from server. Please check if the backend is running.');
      } else {
        alert('Failed to update report: ' + error.message);
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user) return null;

  return (
    <div className="admin-dashboard">
      {/* Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <span>EVENTNIN</span>
          </div>
          <p className="admin-sidebar-subtitle">Admin Panel</p>
        </div>

        <nav className="admin-nav">
          <a href="#admin/dashboard" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Dashboard
          </a>
          <a href="#admin/events" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
              <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
              <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Events
          </a>
          <a href="#admin/users" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
              <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Users
          </a>
          <a href="#admin/categories" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Categories
          </a>
          <a href="#admin/bookings" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
              <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2"/>
              <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2"/>
              <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Bookings
          </a>
          <a href="#admin/organizers" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
              <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Organizers
          </a>
          <a href="#admin/banned-organizers" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
              <path d="M9.5 9L12 11.5 14.5 9" stroke="currentColor" strokeWidth="2"/>
              <path d="M9.5 14L12 11.5 14.5 14" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Banned Organizers
          </a>
          <a href="#admin/reports" className="admin-nav-item active">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
              <path d="M9.5 9L12 11.5 14.5 9" stroke="currentColor" strokeWidth="2"/>
              <path d="M9.5 14L12 11.5 14.5 14" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Report Info
          </a>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={handleLogout} className="admin-logout-btn">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2"/>
              <polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="2"/>
              <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>Report Management</h1>
            <p>Monitor and manage event reports</p>
          </div>
          <div className="admin-user-info">
            <div className="admin-user-avatar">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div>
              <p className="admin-user-name">{user.username}</p>
              <p className="admin-user-role">Administrator</p>
            </div>
          </div>
        </header>

        <div className="admin-content-section">
          <div className="admin-table-header">
            <h2>Event Reports</h2>
            <div className="admin-table-controls">
              <div className="admin-search-box">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                  <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <input
                  type="text"
                  placeholder="Search by event title, reporter, or reason..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="admin-search-input"
                />
              </div>
              <div className="admin-filter-box">
                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="resolved">Resolved</option>
                  <option value="dismissed">Dismissed</option>
                </select>
              </div>
              <button className="admin-btn-secondary" onClick={fetchReports} disabled={loading}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4.93 4.93a10 10 0 0 1 14.14 0L22 7M2 17l2.93 2.07a10 10 0 0 0 14.14 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Refresh
              </button>
            </div>
          </div>

          {loading ? (
            <div className="admin-loading">Loading reports...</div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Event Title</th>
                    <th>Reporter</th>
                    <th>Reason</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="admin-table-empty">
                        No reports found
                      </td>
                    </tr>
                  ) : (
                    filteredReports.map((report) => (
                      <tr key={report.id}>
                        <td>
                          <div className="admin-report-event">
                            <p className="admin-report-event-title">{report.event_title || 'N/A'}</p>
                          </div>
                        </td>
                        <td>
                          <div className="admin-report-user">
                            <p className="admin-report-username">{report.reporter_username || report.reporter_name || 'Anonymous'}</p>
                            <p className="admin-report-email">{report.reporter_email || 'N/A'}</p>
                          </div>
                        </td>
                        <td>
                          <p className="admin-report-reason">{report.reason}</p>
                          {report.description && (
                            <p className="admin-report-description">{report.description}</p>
                          )}
                        </td>
                        <td>{formatDate(report.created_at)}</td>
                        <td>
                          <span className={`admin-badge ${getStatusBadgeClass(report.status)}`}>
                            {report.status || 'pending'}
                          </span>
                        </td>
                        <td>
                          <div className="admin-table-actions">
                            <button 
                              className="admin-btn-primary"
                              onClick={() => openUpdateModal(report)}
                            >
                              Update
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* Update Report Modal */}
      {showUpdateModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3>Update Report Status</h3>
              <button className="admin-modal-close" onClick={closeUpdateModal}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <form onSubmit={handleUpdateReport}>
              <div className="admin-modal-body">
                <div className="admin-form-group">
                  <label>Event Title</label>
                  <p>{selectedReport?.event_title || 'N/A'}</p>
                </div>
                
                <div className="admin-form-group">
                  <label>Reporter</label>
                  <p>{selectedReport?.reporter_username || selectedReport?.reporter_name || 'N/A'}</p>
                </div>
                
                <div className="admin-form-group">
                  <label>Reason</label>
                  <p>{selectedReport?.reason}</p>
                </div>
                
                {selectedReport?.description && (
                  <div className="admin-form-group">
                    <label>Description</label>
                    <p>{selectedReport.description}</p>
                  </div>
                )}
                
                <div className="admin-form-group">
                  <label htmlFor="status">Status</label>
                  <select
                    id="status"
                    value={updateData.status}
                    onChange={(e) => setUpdateData({...updateData, status: e.target.value})}
                    className="admin-form-control"
                    required
                  >
                    <option value="pending">Pending</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="resolved">Resolved</option>
                    <option value="dismissed">Dismissed</option>
                  </select>
                </div>
                
                <div className="admin-form-group">
                  <label htmlFor="admin_notes">Admin Notes</label>
                  <textarea
                    id="admin_notes"
                    value={updateData.admin_notes}
                    onChange={(e) => setUpdateData({...updateData, admin_notes: e.target.value})}
                    className="admin-form-control"
                    rows="4"
                    placeholder="Add notes about this report..."
                  />
                </div>
              </div>
              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={closeUpdateModal}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  Update Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReports;