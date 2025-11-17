import React, { useState, useEffect } from 'react';
import './OrganizerDashboard.css';
import api from '../services/api';

const OrganizerDashboard = () => {
  const [user, setUser] = useState(null);
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [organizerProfile, setOrganizerProfile] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  const [profileFormData, setProfileFormData] = useState({
    organizationName: '',
    organizationType: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    website: '',
    description: '',
    taxId: '',
    businessLicense: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: ''
  });

  useEffect(() => {
    // Check if user is authenticated and is organizer
    const isAuthenticated = api.auth.isAuthenticated();
    const currentUser = api.auth.getCurrentUser();

    if (!isAuthenticated || !currentUser) {
      window.location.hash = 'login';
      return;
    }

    if (currentUser.role !== 'organizer') {
      alert('Access denied. Organizers only.');
      window.location.hash = 'organizer/register';
      return;
    }

    setUser(currentUser);
    fetchOrganizerData();
  }, []);

  useEffect(() => {
    // Handle hash changes to update active menu
    const handleHashChange = () => {
      const hash = window.location.hash.slice(1);
      if (hash === 'organizer/profile') {
        setActiveMenu('profile');
      } else if (hash === 'organizer/events') {
        setActiveMenu('events');
      } else {
        setActiveMenu('dashboard');
      }
    };

    // Check initial hash
    handleHashChange();
    
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const fetchOrganizerData = async () => {
    try {
      // Fetch organizer profile
      const profileResponse = await fetch('http://localhost:5002/api/organizer/profile', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        setOrganizerProfile(profileData);
        // Set form data for editing
        setProfileFormData({
          organizationName: profileData.organization_name || '',
          organizationType: profileData.organization_type || '',
          phone: profileData.phone || '',
          address: profileData.address || '',
          city: profileData.city || '',
          country: profileData.country || '',
          website: profileData.website || '',
          description: profileData.description || '',
          taxId: profileData.tax_id || '',
          businessLicense: profileData.business_license || '',
          contactPerson: profileData.contact_person || '',
          contactEmail: profileData.contact_email || '',
          contactPhone: profileData.contact_phone || ''
        });
      }

      // Fetch organizer events
      const eventsResponse = await fetch('http://localhost:5002/api/organizer/events', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (eventsResponse.ok) {
        const eventsData = await eventsResponse.json();
        setEvents(eventsData);
      }
    } catch (error) {
      console.error('Error fetching organizer data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
      alert('Logout successful!');
      window.location.hash = '';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const handleProfileEdit = () => {
    setEditingProfile(true);
  };

  const handleProfileCancel = () => {
    // Reset form data to original profile values
    setProfileFormData({
      organizationName: organizerProfile.organization_name || '',
      organizationType: organizerProfile.organization_type || '',
      phone: organizerProfile.phone || '',
      address: organizerProfile.address || '',
      city: organizerProfile.city || '',
      country: organizerProfile.country || '',
      website: organizerProfile.website || '',
      description: organizerProfile.description || '',
      taxId: organizerProfile.tax_id || '',
      businessLicense: organizerProfile.business_license || '',
      contactPerson: organizerProfile.contact_person || '',
      contactEmail: organizerProfile.contact_email || '',
      contactPhone: organizerProfile.contact_phone || ''
    });
    setEditingProfile(false);
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('http://localhost:5002/api/organizer/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          organizationName: profileFormData.organizationName,
          organizationType: profileFormData.organizationType,
          phone: profileFormData.phone,
          address: profileFormData.address,
          city: profileFormData.city,
          country: profileFormData.country,
          website: profileFormData.website,
          description: profileFormData.description,
          taxId: profileFormData.taxId,
          businessLicense: profileFormData.businessLicense,
          contactPerson: profileFormData.contactPerson,
          contactEmail: profileFormData.contactEmail,
          contactPhone: profileFormData.contactPhone
        })
      });

      if (response.ok) {
        const updatedProfile = await response.json();
        setOrganizerProfile({
          ...organizerProfile,
          ...profileFormData
        });
        setEditingProfile(false);
        alert('Profile updated successfully!');
      } else {
        const errorData = await response.json();
        alert('Failed to update profile: ' + (errorData.message || 'Unknown error'));
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('An error occurred while updating the profile.');
    }
  };

  // Calculate total attendees from all events
  const totalAttendees = events.reduce((total, event) => total + (event.attendees || 0), 0);

  // Sample data for charts
  const salesData = [
    { month: 'Jan', value: 1200 },
    { month: 'Feb', value: 2500 },
    { month: 'Mar', value: 1800 },
    { month: 'Apr', value: 3200 },
    { month: 'May', value: 2800 },
    { month: 'Jun', value: 4100 }
  ];

  const maxValue = Math.max(...salesData.map(d => d.value));

  if (loading) {
    return (
      <div className="organizer-dashboard">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user || !organizerProfile) {
    return null;
  }

  // Render profile page
  const renderProfilePage = () => {
    return (
      <div className="organizer-content-section">
        <div className="organizer-section-header">
          <h2>Organizer Profile</h2>
          {!editingProfile && (
            <button className="organizer-primary-btn" onClick={handleProfileEdit}>
              Edit Profile
            </button>
          )}
        </div>
        
        {editingProfile ? (
          <form onSubmit={handleProfileSave} className="organizer-profile-form">
            <div className="organizer-profile-grid">
              <div className="organizer-form-group">
                <label htmlFor="organizationName">Organization Name *</label>
                <input
                  type="text"
                  id="organizationName"
                  name="organizationName"
                  value={profileFormData.organizationName}
                  onChange={handleProfileChange}
                  required
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="organizationType">Organization Type</label>
                <input
                  type="text"
                  id="organizationType"
                  name="organizationType"
                  value={profileFormData.organizationType}
                  onChange={handleProfileChange}
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="phone">Phone *</label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={profileFormData.phone}
                  onChange={handleProfileChange}
                  required
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="contactPerson">Contact Person *</label>
                <input
                  type="text"
                  id="contactPerson"
                  name="contactPerson"
                  value={profileFormData.contactPerson}
                  onChange={handleProfileChange}
                  required
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="contactEmail">Contact Email *</label>
                <input
                  type="email"
                  id="contactEmail"
                  name="contactEmail"
                  value={profileFormData.contactEmail}
                  onChange={handleProfileChange}
                  required
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="contactPhone">Contact Phone *</label>
                <input
                  type="text"
                  id="contactPhone"
                  name="contactPhone"
                  value={profileFormData.contactPhone}
                  onChange={handleProfileChange}
                  required
                />
              </div>
              
              <div className="organizer-form-group full-width">
                <label htmlFor="address">Address</label>
                <textarea
                  id="address"
                  name="address"
                  value={profileFormData.address}
                  onChange={handleProfileChange}
                  rows="3"
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={profileFormData.city}
                  onChange={handleProfileChange}
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="country">Country</label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={profileFormData.country}
                  onChange={handleProfileChange}
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="website">Website</label>
                <input
                  type="url"
                  id="website"
                  name="website"
                  value={profileFormData.website}
                  onChange={handleProfileChange}
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="taxId">Tax ID</label>
                <input
                  type="text"
                  id="taxId"
                  name="taxId"
                  value={profileFormData.taxId}
                  onChange={handleProfileChange}
                />
              </div>
              
              <div className="organizer-form-group">
                <label htmlFor="businessLicense">Business License</label>
                <input
                  type="text"
                  id="businessLicense"
                  name="businessLicense"
                  value={profileFormData.businessLicense}
                  onChange={handleProfileChange}
                />
              </div>
              
              <div className="organizer-form-group full-width">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={profileFormData.description}
                  onChange={handleProfileChange}
                  rows="4"
                />
              </div>
            </div>
            
            <div className="organizer-form-actions">
              <button type="button" className="organizer-btn-secondary" onClick={handleProfileCancel}>
                Cancel
              </button>
              <button type="submit" className="organizer-primary-btn">
                Save Changes
              </button>
            </div>
          </form>
        ) : (
          <div className="organizer-profile-view">
            <div className="organizer-profile-grid">
              <div className="organizer-profile-item">
                <label>Organization Name</label>
                <p>{organizerProfile.organization_name}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Organization Type</label>
                <p>{organizerProfile.organization_type || '-'}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Phone</label>
                <p>{organizerProfile.phone}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Contact Person</label>
                <p>{organizerProfile.contact_person}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Contact Email</label>
                <p>{organizerProfile.contact_email}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Contact Phone</label>
                <p>{organizerProfile.contact_phone}</p>
              </div>
              
              <div className="organizer-profile-item full-width">
                <label>Address</label>
                <p>{organizerProfile.address || '-'}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>City</label>
                <p>{organizerProfile.city || '-'}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Country</label>
                <p>{organizerProfile.country || '-'}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Website</label>
                <p>{organizerProfile.website || '-'}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Tax ID</label>
                <p>{organizerProfile.tax_id || '-'}</p>
              </div>
              
              <div className="organizer-profile-item">
                <label>Business License</label>
                <p>{organizerProfile.business_license || '-'}</p>
              </div>
              
              <div className="organizer-profile-item full-width">
                <label>Description</label>
                <p>{organizerProfile.description || '-'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  // Render dashboard page
  const renderDashboardPage = () => {
    return (
      <>
        <div className="organizer-stats-grid">
          <div className="organizer-stat-card">
            <div className="organizer-stat-icon" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div className="organizer-stat-content">
              <p className="organizer-stat-label">Total Events</p>
              <h3 className="organizer-stat-value">{events.length}</h3>
              <p className="organizer-stat-change positive">+2 this month</p>
            </div>
          </div>

          <div className="organizer-stat-card">
            <div className="organizer-stat-icon" style={{background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div className="organizer-stat-content">
              <p className="organizer-stat-label">Total Attendees</p>
              <h3 className="organizer-stat-value">{totalAttendees}</h3>
              <p className="organizer-stat-change positive">+15% from last month</p>
            </div>
          </div>

          <div className="organizer-stat-card">
            <div className="organizer-stat-icon" style={{background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
                <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div className="organizer-stat-content">
              <p className="organizer-stat-label">Total Bookings</p>
              <h3 className="organizer-stat-value">856</h3>
              <p className="organizer-stat-change positive">+23% from last month</p>
            </div>
          </div>

          <div className="organizer-stat-card">
            <div className="organizer-stat-icon" style={{background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" strokeWidth="2"/>
                <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div className="organizer-stat-content">
              <p className="organizer-stat-label">Revenue</p>
              <h3 className="organizer-stat-value">$12,450</h3>
              <p className="organizer-stat-change positive">+18% from last month</p>
            </div>
          </div>
        </div>

        <div className="organizer-content-section">
          <div className="organizer-section-header">
            <h2>Recent Events</h2>
            <button className="organizer-primary-btn" onClick={() => window.location.hash = 'organizer/events'}>
              View All Events
            </button>
          </div>
          <div className="organizer-events-grid">
            {events.slice(0, 3).map(event => (
              <div key={event.id} className="organizer-event-card">
                <div className="organizer-event-image">
                  <img src={event.image || "https://placehold.co/300x200"} alt={event.title} />
                </div>
                <div className="organizer-event-content">
                  <h3>{event.title || "Event Title"}</h3>
                  <p className="organizer-event-date">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    {new Date(event.date || "2023-01-01").toLocaleDateString()}
                  </p>
                  <div className="organizer-event-stats">
                    <span className="organizer-event-attendees">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                        <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      {event.attendees || 0} attendees
                    </span>
                    <span className="organizer-event-price">
                      ${event.price || 0}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="organizer-content-section">
          <h2>Quick Actions</h2>
          <div className="organizer-actions-grid">
            <button className="organizer-action-btn" onClick={() => window.location.hash = 'create'}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2"/>
                <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Create New Event
            </button>
            <button className="organizer-action-btn" onClick={() => window.location.hash = 'organizer/profile'}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Edit Profile
            </button>
            <button className="organizer-action-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2"/>
                <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2"/>
              </svg>
              View Reports
            </button>
            <button className="organizer-action-btn">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" stroke="currentColor" strokeWidth="2"/>
              </svg>
              Settings
            </button>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="organizer-dashboard">
      {/* Sidebar */}
      <aside className="organizer-sidebar">
        <div className="organizer-sidebar-header">
          <div className="organizer-sidebar-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <span>EVENTNIN</span>
          </div>
          <p className="organizer-sidebar-subtitle">Organizer Panel</p>
        </div>

        <nav className="organizer-nav">
          <a href="#organizer/dashboard" className={`organizer-nav-item ${activeMenu === 'dashboard' ? 'active' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Dashboard
          </a>
          <a href="#organizer/events" className={`organizer-nav-item ${activeMenu === 'events' ? 'active' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
              <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
              <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
            </svg>
            My Events
          </a>
          <a href="#organizer/profile" className={`organizer-nav-item ${activeMenu === 'profile' ? 'active' : ''}`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
              <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Profile
          </a>
        </nav>

        <div className="organizer-sidebar-footer">
          <button onClick={handleLogout} className="organizer-logout-btn">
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
      <main className="organizer-main">
        <header className="organizer-header">
          <div>
            <h1>{activeMenu === 'profile' ? 'Profile' : 'Dashboard'}</h1>
            <p>Welcome back, {organizerProfile.organization_name || user.full_name}</p>
          </div>
          <div className="organizer-user-info">
            <div className="organizer-user-avatar">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div>
              <p className="organizer-user-name">{user.username}</p>
              <p className="organizer-user-role">Event Organizer</p>
            </div>
          </div>
        </header>

        {activeMenu === 'profile' ? renderProfilePage() : renderDashboardPage()}
      </main>
    </div>
  );
};

export default OrganizerDashboard;