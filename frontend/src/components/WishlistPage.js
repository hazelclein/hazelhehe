import React, { useEffect, useState } from 'react';
import './WishlistPage.css';
import api from '../services/api';

const WishlistPage = () => {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    const currentUser = api.auth.getCurrentUser();

    if (!isAuthenticated || !currentUser) {
      alert('Anda harus login terlebih dahulu untuk melihat wishlist!');
      window.location.hash = 'login';
      return;
    }

    setUser(currentUser);
    fetchWishlist();
  }, []);

  const fetchWishlist = async () => {
    try {
      setLoading(true);
      const response = await api.wishlist.getAll();
      const data = response.events || [];
      setEvents(data);
    } catch (error) {
      console.error('Error fetching wishlist:', error);
      alert('Gagal memuat wishlist');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const handleOpenEvent = (eventId) => {
    window.location.hash = `event-detail/${eventId}`;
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

  const isWishlisted = (eventId) => {
    // In wishlist page, all events are wishlisted
    return true;
  };

  const handleToggleWishlist = async (eventId, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      alert('Anda harus login terlebih dahulu untuk menggunakan wishlist!');
      window.location.hash = 'login';
      return;
    }

    try {
      await api.wishlist.remove(eventId);
      // Remove from local state
      setEvents(prevEvents => prevEvents.filter(event => event.id !== eventId));
      alert('Event removed from wishlist');
    } catch (error) {
      console.error('Error removing from wishlist:', error);
      alert('Gagal menghapus dari wishlist');
    }
  };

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
            <a href="#events" className="active">Events</a>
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

      {/* Filters Section - Simplified for Wishlist */}
      <section className="filters-section">
        <div className="container">
          <div className="filters-wrapper">
            {/* Page Title & Count */}
            <div className="filters-header">
              <div className="filters-title-group">
                <h1 className="filters-title">My Wishlist</h1>
                <span className="filters-count">{events.length} events</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="events-grid-section">
        <div className="container">
          {loading ? (
            <div className="loading-container">
              <p>Loading wishlist...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="no-events-container">
              <div className="wishlist-empty">
                <h2>Belum ada event di wishlist</h2>
                <p>Temukan event menarik dan klik ikon bookmark untuk menambahkannya ke wishlist.</p>
                <button className="wishlist-back-btn" onClick={() => (window.location.hash = 'events')}>
                  Cari Event
                </button>
              </div>
            </div>
          ) : (
            <div className="events-bento-grid">
              {events.map((event, index) => (
                <a 
                  href={`#event-detail/${event.id}`} 
                  key={event.id} 
                  className={`event-card-modern ${index % 5 === 0 ? 'card-wide' : ''} ${index % 7 === 0 ? 'card-tall' : ''}`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {event.featured && (
                    <div className="featured-badge-modern">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"/>
                      </svg>
                    </div>
                  )}
                  <div className="event-modern-image">
                    <img src={event.image} alt={event.title} />
                    <div className="event-image-gradient"></div>
                    <div className="event-shine"></div>
                    <div className="event-glow"></div>
                    <div className="event-hover-overlay">
                      <button className="btn-view-details-overlay">
                        <span>View Details</span>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <polyline points="12 5 19 12 12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div className="event-modern-content">
                    <div className="event-top-bar">
                      <div className="event-category-modern">
                        <span className="category-icon-small">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 7h-4M4 7h4M12 7V3M8 21h8M12 21v-4M12 3v4M8 7l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </span>
                        {event.category}
                      </div>
                      <div className="event-top-actions">
                        <button
                          className={`wishlist-toggle-btn ${isWishlisted(event.id) ? 'active' : ''}`}
                          onClick={(e) => handleToggleWishlist(event.id, e)}
                          aria-label={isWishlisted(event.id) ? 'Remove from wishlist' : 'Add to wishlist'}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill={isWishlisted(event.id) ? 'currentColor' : 'none'} xmlns="http://www.w3.org/2000/svg">
                            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </button>
                        <div className="event-price-modern">
                          <span className="price-icon">💰</span>
                          {event.price}
                        </div>
                      </div>
                    </div>
                    <h3 className="event-modern-title">{event.title}</h3>
                    <div className="event-modern-meta">
                      <div className="event-meta-row">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                          <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                          <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        <span>{formatDate(event.date)}</span>
                      </div>
                      <div className="event-meta-row">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        <span>{event.location}</span>
                      </div>
                    </div>
                    <div className="event-modern-footer">
                      <div className="event-attendees-modern">
                        <div className="attendees-avatars">
                          <div className="avatar"></div>
                          <div className="avatar"></div>
                          <div className="avatar"></div>
                        </div>
                        <span>{event.attendees}+ going</span>
                      </div>
                      <button 
                        className="btn-book-now-card" 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleOpenEvent(event.id);
                        }}
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </a>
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

export default WishlistPage;