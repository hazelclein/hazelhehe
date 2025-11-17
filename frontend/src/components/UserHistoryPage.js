import React, { useEffect, useState } from 'react';
import './UserHistoryPage.css';
import api from '../services/api';

const UserHistoryPage = () => {
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [eventHistory, setEventHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all'); // all, past

  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    const currentUser = api.auth.getCurrentUser();

    if (!isAuthenticated || !currentUser) {
      alert('Anda harus login terlebih dahulu!');
      window.location.hash = 'login';
      return;
    }

    setUser(currentUser);
    fetchEventHistory();
  }, []);

  const fetchEventHistory = async () => {
    try {
      setLoading(true);
      // Fetch actual user bookings from API
      const response = await api.bookings.getMyBookings();
      const bookings = response.bookings || [];
      
      // Transform bookings data to match the event history format
      const transformedEvents = bookings.map(booking => {
        const eventDate = new Date(booking.event_date);
        const now = new Date();
        const status = eventDate < now ? 'attended' : 'upcoming';
        
        return {
          id: booking.event_id,
          title: booking.event_title,
          date: booking.event_date,
          time: '00:00', // This would need to come from the event data
          location: '', // This would need to come from the event data
          image: 'https://placehold.co/400x250', // This would need to come from the event data
          category: '', // This would need to come from the event data
          status: status,
          ticketType: booking.ticket_type,
          attendees: 0 // This would need to come from the event data
        };
      });
      
      setEventHistory(transformedEvents);
    } catch (error) {
      console.error('Error fetching event history:', error);
      alert('Gagal memuat riwayat event');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
      setUser(null);
      setShowDropdown(false);
      alert('Logout berhasil!');
      window.location.hash = '';
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const filterEvents = () => {
    const now = new Date();
    // Use the tab-based filtering
    return eventHistory.filter(event => {
      const eventDate = new Date(event.date);
      if (activeTab === 'upcoming') return eventDate >= now;
      if (activeTab === 'past') return eventDate < now;
      return true;
    });
  };

  const filteredEvents = filterEvents();

  if (!user) {
    return null;
  }

  return (
    <div className="events-page">
      {/* Animated Background */}
      <div className="animated-bg">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>
      <div className="particles">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 20}s`,
              animationDuration: `${15 + Math.random() * 10}s`
            }}
          />
        ))}
      </div>

      {/* Header */}
      <header className="header">
        <div className="container">
          <a href="#" className="logo">
            <div className="logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="logo-text">EVENTIFY</span>
          </a>
          
          <nav className="nav">
            <a href="#">Home</a>
            <a href="#events">Events</a>
            <a href="#blogs">Blogs</a>
            <a href="#contact">Contact</a>
          </nav>
          
          <div className="header-actions">
            {user ? (
              <div className="user-profile">
                <button 
                  className="profile-button" 
                  onClick={() => setShowDropdown(!showDropdown)}
                >
                  <div className="profile-avatar">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span className="profile-name">{user.username}</span>
                  <svg className="dropdown-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
                {showDropdown && (
                  <div className="profile-dropdown">
                    <div className="dropdown-header">
                      <p className="dropdown-name">{user.full_name}</p>
                      <p className="dropdown-email">{user.email}</p>
                    </div>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item" onClick={() => window.location.hash = 'my-tickets'}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      My Tickets
                    </button>
                    <button className="dropdown-item" onClick={() => window.location.hash = 'event-history'}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <polyline points="12 6 12 12 16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Event History
                    </button>
                    <button className="dropdown-item" onClick={() => window.location.hash = 'wishlist'}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Wishlist
                    </button>
                    <button className="dropdown-item" onClick={() => window.location.hash = 'settings'}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Settings
                    </button>
                    <button className="dropdown-item" onClick={handleLogout}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <a href="#login" className="btn-login"><span>Login</span></a>
                <a href="#signin" className="btn-signin"><span>Sign In</span></a>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Page Header */}
      <section className="filters-section">
        <div className="container">
          <div className="filters-wrapper">
            <div className="filters-header">
              <div className="filters-title-group">
                <h1 className="filters-title">Event History</h1>
                <span className="filters-count">{filteredEvents.length} events</span>
              </div>
            </div>

            {/* Tabs */}
            <div className="history-tabs">
              <button 
                className={`history-tab ${activeTab === 'all' ? 'active' : ''}`}
                onClick={() => setActiveTab('all')}
              >
                All Events
              </button>
              <button 
                className={`history-tab ${activeTab === 'upcoming' ? 'active' : ''}`}
                onClick={() => setActiveTab('upcoming')}
              >
                Upcoming
              </button>
              <button 
                className={`history-tab ${activeTab === 'past' ? 'active' : ''}`}
                onClick={() => setActiveTab('past')}
              >
                Past Events
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Events List */}
      <section className="events-grid-section">
        <div className="container">
          {loading ? (
            <div className="loading-container">
              <p>Loading event history...</p>
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="no-events-container">
              <div className="wishlist-empty">
                <h2>No events found</h2>
                <p>You haven't attended any events yet.</p>
                <button className="wishlist-back-btn" onClick={() => (window.location.hash = 'events')}>
                  Browse Events
                </button>
              </div>
            </div>
          ) : (
            <div className="history-grid">
              {filteredEvents.map((event, index) => (
                <div 
                  key={event.id} 
                  className="history-card"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="history-card-image">
                    <img src={event.image} alt={event.title} />
                    <div className={`history-status-badge ${event.status}`}>
                      {event.status === 'attended' ? 'Attended' : 'Upcoming'}
                    </div>
                  </div>
                  <div className="history-card-content">
                    <div className="history-card-category">{event.category}</div>
                    <h3 className="history-card-title">{event.title}</h3>
                    <div className="history-card-meta">
                      <div className="history-meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                          <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                          <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        <span>{formatDate(event.date)}</span>
                      </div>
                      <div className="history-meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        <span>{event.location}</span>
                      </div>
                    </div>
                    <div className="history-card-footer">
                      <div className="history-ticket-type">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {event.ticketType} Ticket
                      </div>
                      <button 
                        className="btn-view-details"
                        onClick={() => window.location.hash = `event-detail/${event.id}`}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-col">
              <h4>EVENTIFY</h4>
              <p>Discover and book amazing events happening around you.</p>
            </div>
            <div className="footer-col">
              <h4>Quick Links</h4>
              <ul>
                <li><a href="#">Home</a></li>
                <li><a href="#events">Events</a></li>
                <li><a href="#blogs">Blogs</a></li>
                <li><a href="#contact">Contact</a></li>
              </ul>
            </div>
            <div className="footer-col">
              <h4>Support</h4>
              <ul>
                <li><a href="#help">Help Center</a></li>
                <li><a href="#terms">Terms of Service</a></li>
                <li><a href="#privacy">Privacy Policy</a></li>
              </ul>
            </div>
          </div>
          <div className="footer-bottom">
            <p>© 2024 Eventify. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UserHistoryPage;