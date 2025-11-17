import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import './AdminUsers.css';
import api from '../services/api';

const AdminBannedOrganizers = () => {
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [bannedOrganizers, setBannedOrganizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showUnbanModal, setShowUnbanModal] = useState(false);
  const [organizerToUnban, setOrganizerToUnban] = useState(null);

  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    const storedUser = api.auth.getCurrentUser();

    if (!isAuthenticated || !storedUser || storedUser.role !== 'admin') {
      window.location.hash = 'admin/login';
      return;
    }

    setCurrentAdmin(storedUser);
    fetchBannedOrganizers();
  }, []);

  const fetchBannedOrganizers = async () => {
    try {
      setLoading(true);
      // Fetch banned organizers using the new API endpoint
      const response = await api.users.getBannedOrganizers();
      setBannedOrganizers(response.organizers);
    } catch (error) {
      console.error('Failed to fetch banned organizers:', error);
      alert(error.message || 'Gagal mengambil data organizer yang dibanned.');
    } finally {
      setLoading(false);
    }
  };

  const openUnbanModal = (organizer) => {
    setOrganizerToUnban(organizer);
    setShowUnbanModal(true);
  };

  const closeUnbanModal = () => {
    setShowUnbanModal(false);
    setOrganizerToUnban(null);
  };

  const handleUnbanOrganizer = async () => {
    if (!organizerToUnban) return;

    try {
      // Unban organizer by updating their role back to 'organizer'
      await api.users.update(organizerToUnban.id, { 
        role: 'organizer',
        was_organizer: null,
        banned_date: null
      });
      await fetchBannedOrganizers();
      closeUnbanModal();
      alert('Organizer berhasil di-unbanned.');
    } catch (error) {
      console.error('Failed to unban organizer:', error);
      alert(error.message || 'Gagal meng-unban organizer.');
    }
  };

  const filteredOrganizers = bannedOrganizers.filter(organizer => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (organizer.full_name && organizer.full_name.toLowerCase().includes(term)) ||
      (organizer.username && organizer.username.toLowerCase().includes(term)) ||
      (organizer.email && organizer.email.toLowerCase().includes(term))
    );
  });

  if (!currentAdmin) {
    return null;
  }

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
          <a href="#admin/banned-organizers" className="admin-nav-item active">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
              <path d="M9.5 9L12 11.5 14.5 9" stroke="currentColor" strokeWidth="2"/>
              <path d="M9.5 14L12 11.5 14.5 14" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Banned Organizers
          </a>
          <a href="#admin/reports" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
              <path d="M9.5 9L12 11.5 14.5 9" stroke="currentColor" strokeWidth="2"/>
              <path d="M9.5 14L12 11.5 14.5 14" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Report Info
          </a>
        </nav>

        <div className="admin-sidebar-footer">
          <button onClick={() => {
            api.auth.logout();
            window.location.hash = '';
          }} className="admin-logout-btn">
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
            <h1>Banned Organizers</h1>
            <p>Manage banned organizer accounts</p>
          </div>
          <div className="admin-user-info">
            <div className="admin-user-avatar">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div>
              <p className="admin-user-name">{currentAdmin.username}</p>
              <p className="admin-user-role">Administrator</p>
            </div>
          </div>
        </header>

        <div className="admin-content-section">
          <div className="admin-table-header">
            <h2>Banned Organizer List</h2>
            <div className="admin-table-controls">
              <div className="admin-search-box">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                  <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <input
                  type="text"
                  placeholder="Search banned organizers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="admin-search-input"
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="admin-loading">Loading banned organizers...</div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Username</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Banned Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrganizers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="admin-table-empty">
                        No banned organizers found
                      </td>
                    </tr>
                  ) : (
                    filteredOrganizers.map((organizer) => (
                      <tr key={organizer.id}>
                        <td>{organizer.username}</td>
                        <td>{organizer.full_name}</td>
                        <td>{organizer.email}</td>
                        <td>{organizer.banned_date ? new Date(organizer.banned_date).toLocaleDateString() : 'N/A'}</td>
                        <td>
                          <div className="admin-table-actions">
                            <button 
                              className="admin-btn-primary"
                              onClick={() => openUnbanModal(organizer)}
                            >
                              Unban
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

      {/* Unban Organizer Modal */}
      {showUnbanModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3>Unban Organizer</h3>
              <button className="admin-modal-close" onClick={closeUnbanModal}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <div className="admin-modal-body">
              <p>Are you sure you want to unban <strong>{organizerToUnban?.full_name}</strong>?</p>
              <p>This will:</p>
              <ul>
                <li>Restore their organizer privileges</li>
                <li>Allow them to create new events</li>
                <li>Allow them to access their organizer dashboard</li>
                <li>Restore their previous events (if not deleted)</li>
              </ul>
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn-secondary" onClick={closeUnbanModal}>
                Cancel
              </button>
              <button className="admin-btn-primary" onClick={handleUnbanOrganizer}>
                Unban Organizer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBannedOrganizers;