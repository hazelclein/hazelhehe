import React, { useState, useEffect } from 'react';
import './EventDetailPage.css';
import api, { axiosInstance } from '../services/api';
import { formatCurrency, getCurrencySymbol } from '../utils/currencyFormatter';

const EventDetailPage = ({ eventId }) => {
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [selectedTicketType, setSelectedTicketType] = useState('regular');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [inWishlist, setInWishlist] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');

  useEffect(() => {
    const authenticated = api.auth.isAuthenticated();
    const currentUser = api.auth.getCurrentUser();
    setIsAuthenticated(authenticated);
    setUser(currentUser);
    fetchEventDetail();
    if (authenticated && currentUser) {
      checkWishlistStatus(eventId);
    } else {
      setInWishlist(false);
    }
    
    // Test API connectivity
    testApiConnectivity();
  }, [eventId]);

  const testApiConnectivity = async () => {
    try {
      // Simple test to check if API is reachable
      await axiosInstance.get('/events');
    } catch (error) {
      console.warn('API connectivity test failed:', error);
      // Don't show alert for this test, just log it
    }
  };

  const fetchEventDetail = async () => {
    try {
      setLoading(true);
      const response = await api.events.getById(eventId);
      // Handle different response structures
      const eventData = response.data || response.event || response;
      if (eventData) {
        setEvent(eventData);
      } else {
        throw new Error('No event data received');
      }
    } catch (error) {
      console.error('Error fetching event detail:', error);
      // More detailed error message
      if (error.response) {
        alert(`Failed to load event details: ${error.response.status} - ${error.response.statusText}`);
      } else if (error.request) {
        alert('Failed to load event details: No response from server. Please check if the backend is running.');
      } else {
        alert('Failed to load event details: ' + error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const checkWishlistStatus = async (id) => {
    try {
      if (!api.auth.isAuthenticated()) {
        setInWishlist(false);
        return;
      }
      const response = await api.wishlist.check(id);
      const value = response.inWishlist ?? response.in_wishlist ?? response.in_wish_list;
      setInWishlist(!!value);
    } catch (error) {
      console.error('Error checking wishlist status:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
      setUser(null);
      setIsAuthenticated(false);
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

  // Get ticket types from event data or use defaults
  const getTicketTypes = () => {
    if (event && event.ticket_prices) {
      const types = [];
      if (event.ticket_prices.regular) {
        types.push({ id: 'regular', name: 'Regular Ticket', price: parseFloat(event.ticket_prices.regular) });
      }
      if (event.ticket_prices.vip) {
        types.push({ id: 'vip', name: 'VIP Ticket', price: parseFloat(event.ticket_prices.vip) });
      }
      if (event.ticket_prices.premium) {
        types.push({ id: 'premium', name: 'Premium Ticket', price: parseFloat(event.ticket_prices.premium) });
      }
      return types;
    }
    // Default fallback
    return [
      { id: 'regular', name: 'Regular Ticket', price: 45.00 },
      { id: 'vip', name: 'VIP Ticket', price: 99.00 },
      { id: 'premium', name: 'Premium Ticket', price: 149.00 }
    ];
  };
  
  const ticketTypes = getTicketTypes();

  const selectedTicket = ticketTypes.find(t => t.id === selectedTicketType);
  const totalPrice = selectedTicket ? selectedTicket.price * ticketQuantity : 0;
  
  // Format price with event currency
  const formatPrice = (amount) => {
    const currencyCode = event?.currency || 'USD';
    return formatCurrency(amount, currencyCode);
  };

  // Show loading state
  if (loading) {
    return (
      <div className="event-detail-page">
        <div className="loading-container">
          <p>Loading event details...</p>
        </div>
      </div>
    );
  }

  // Show error state if event not found
  if (!event) {
    return (
      <div className="event-detail-page">
        <div className="error-container">
          <p>Event not found</p>
          <a href="#events" className="btn-back">Back to Events</a>
        </div>
      </div>
    );
  }

  const handleQuantityChange = (change) => {
    const newQuantity = ticketQuantity + change;
    if (newQuantity >= 1 && newQuantity <= 10) {
      setTicketQuantity(newQuantity);
    }
  };

  const handleBooking = () => {
    // Check if user is logged in
    if (!isAuthenticated) {
      alert('Anda harus login terlebih dahulu untuk membeli ticket!');
      window.location.hash = 'login';
      return;
    }

    // Proceed to payment page
    console.log('Booking:', {
      eventId: event.id,
      ticketType: selectedTicketType,
      quantity: ticketQuantity,
      totalPrice,
      user: user
    });
    
    // Redirect to payment page
    window.location.hash = `payment/${event.id}`;
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated || !user) {
      alert('Anda harus login terlebih dahulu untuk menggunakan wishlist!');
      window.location.hash = 'login';
      return;
    }

    try {
      if (inWishlist) {
        await api.wishlist.remove(event.id);
        setInWishlist(false);
      } else {
        await api.wishlist.add(event.id);
        setInWishlist(true);
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
      alert('Gagal mengupdate wishlist');
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    
    if (!reportReason) {
      alert('Please select a reason for reporting');
      return;
    }
    
    try {
      const reportData = {
        event_id: eventId,
        reason: reportReason,
        description: reportDescription
      };
      
      const response = await api.reports.create(reportData);
      // Check if the report was created successfully
      if (response && (response.success || response.id || response.data)) {
        setShowReportModal(false);
        setReportReason('');
        setReportDescription('');
        alert('Report submitted successfully. Thank you for helping us maintain a safe community.');
      } else {
        throw new Error('Invalid response from server');
      }
    } catch (error) {
      console.error('Error submitting report:', error);
      // More detailed error message
      if (error.response) {
        alert(`Failed to submit report: ${error.response.status} - ${error.response.statusText}`);
      } else if (error.request) {
        alert('Failed to submit report: No response from server. Please check if the backend is running.');
      } else {
        alert('Failed to submit report: ' + error.message);
      }
    }
  };

  return (
    <div className="event-detail-page">
      {/* Header */}
      <header className="header">
        <div className="container">
          <a href="#events" className="logo">
            <div className="logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="logo-text">EVENTNIN</span>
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
                    <button
                      className="dropdown-item"
                      onClick={() => {
                        window.location.hash = 'wishlist';
                        setShowDropdown(false);
                      }}
                    >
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
                <a href="#login" className="btn-login">Login</a>
                <a href="#signin" className="btn-signin">Sign In</a>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Back Button */}
      <div className="back-section">
        <div className="container">
          <a href="#events" className="btn-back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Events
          </a>
        </div>
      </div>

      {/* Hero Image */}
      <section className="event-hero">
        <div className="event-hero-image">
          <img src={event.image} alt={event.title} />
          <div className="event-hero-overlay"></div>
        </div>
      </section>

      {/* Main Content */}
      <section className="event-content">
        <div className="container">
          <div className="event-layout">
            {/* Left Column - Event Details */}
            <div className="event-details">
              <div className="event-category-row">
                <div className="event-category-badge">{event.category}</div>
                <button
                  type="button"
                  className={`event-detail-wishlist-btn ${inWishlist ? 'active' : ''}`}
                  onClick={handleToggleWishlist}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill={inWishlist ? 'currentColor' : 'none'} xmlns="http://www.w3.org/2000/svg">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>{inWishlist ? 'Saved' : 'Save'}</span>
                </button>
                {isAuthenticated && user && (
                  <button
                    type="button"
                    className="event-detail-report-btn"
                    onClick={() => setShowReportModal(true)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2"/>
                      <path d="M9.5 9L12 11.5 14.5 9" stroke="currentColor" strokeWidth="2"/>
                      <path d="M9.5 14L12 11.5 14.5 14" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    <span>Report</span>
                  </button>
                )}
              </div>
              <h1 className="event-detail-title">{event.title}</h1>
              
              {event.rating && (
                <div className="event-rating">
                  <div className="stars">
                    {[...Array(5)].map((_, i) => (
                      <svg key={i} width="20" height="20" viewBox="0 0 24 24" fill={i < Math.floor(event.rating) ? '#FFC107' : 'none'} xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" stroke="#FFC107" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    ))}
                  </div>
                  <span className="rating-text">{event.rating} ({event.reviews || 0} reviews)</span>
                </div>
              )}

              <div className="event-meta-info">
                <div className="meta-item">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <div>
                    <div className="meta-label">Date & Time</div>
                    <div className="meta-value">{formatDate(event.date)}</div>
                    <div className="meta-subvalue">{event.time}</div>
                  </div>
                </div>

                <div className="meta-item">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <div>
                    <div className="meta-label">Location</div>
                    <div className="meta-value">{event.location}</div>
                    {event.fullAddress && <div className="meta-subvalue">{event.fullAddress}</div>}
                  </div>
                </div>

                <div className="meta-item">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M17 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <div>
                    <div className="meta-label">Attendees</div>
                    <div className="meta-value">{event.attendees || 0}+ going</div>
                    {event.totalCapacity && <div className="meta-subvalue">{event.totalCapacity - (event.attendees || 0)} spots left</div>}
                  </div>
                </div>

                {event.organizer && (
                  <div className="meta-item">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <div>
                      <div className="meta-label">Organized by</div>
                      <div className="meta-value">{event.organizer}</div>
                    </div>
                  </div>
                )}
              </div>

              <div className="section-block">
                <h2 className="section-title">About This Event</h2>
                <p className="event-description">{event.description}</p>
              </div>

              {event.highlights && event.highlights.length > 0 && (
                <div className="section-block">
                  <h2 className="section-title">Event Highlights</h2>
                  <ul className="highlights-list">
                    {event.highlights.map((highlight, index) => (
                      <li key={index}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {event.schedule && event.schedule.length > 0 && (
                <div className="section-block">
                  <h2 className="section-title">Event Schedule</h2>
                  <div className="schedule-list">
                    {event.schedule.map((item, index) => (
                      <div key={index} className="schedule-item">
                        <div className="schedule-time">{item.time}</div>
                        <div className="schedule-activity">{item.activity}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {event.rules && event.rules.length > 0 && (
                <div className="section-block">
                  <h2 className="section-title">Event Rules</h2>
                  <ul className="rules-list">
                    {event.rules.map((rule, index) => (
                      <li key={index}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {rule}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right Column - Booking Card */}
            <div className="booking-sidebar">
              <div className="booking-card">
                <h3 className="booking-title">Ticket Information</h3>
                
                <div className="ticket-price-info">
                  <div className="price-label">Starting From</div>
                  <div className="price-amount">{event.price}</div>
                  <div className="price-per">per person</div>
                </div>

                <div className="ticket-types-simple">
                  <div className="ticket-type-label">Available Tickets:</div>
                  {ticketTypes.map(ticket => (
                    <div key={ticket.id} className="ticket-type-row">
                      <div className="ticket-type-info">
                        <div className="ticket-type-name">{ticket.name}</div>
                      </div>
                      <div className="ticket-type-price">{formatPrice(ticket.price)}</div>
                    </div>
                  ))}
                </div>

                <div className="event-info-list">
                  <div className="info-item">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="12 6 12 12 16 14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Duration: 5 hours</span>
                  </div>
                  <div className="info-item">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>{event.attendees} attending</span>
                  </div>
                  <div className="info-item">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Instant confirmation</span>
                  </div>
                  <div className="info-item">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Mobile ticket accepted</span>
                  </div>
                </div>

                <button 
                  onClick={handleBooking} 
                  className="btn-book-now"
                >
                  {isAuthenticated ? (
                    `Book Now - ${formatPrice(totalPrice)}`
                  ) : (
                    <>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '8px'}}>
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                        <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                      </svg>
                      Login to Book - {formatPrice(totalPrice)}
                    </>
                  )}
                </button>

                <div className="booking-note">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="12" y1="16" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="12" y1="8" x2="12.01" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Free cancellation up to 24 hours before the event</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Report Modal */}
      {showReportModal && (
        <div className="report-modal-overlay">
          <div className="report-modal">
            <div className="report-modal-header">
              <h3>Report Event</h3>
              <button className="report-modal-close" onClick={() => setShowReportModal(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <form onSubmit={handleReportSubmit}>
              <div className="report-modal-body">
                <div className="report-form-group">
                  <label>Event</label>
                  <p className="report-event-title">{event.title}</p>
                </div>
                
                <div className="report-form-group">
                  <label htmlFor="reportReason">Reason for Reporting *</label>
                  <select
                    id="reportReason"
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="report-form-control"
                    required
                  >
                    <option value="">Select a reason</option>
                    <option value="Inappropriate Content">Inappropriate Content</option>
                    <option value="Spam or Fraud">Spam or Fraud</option>
                    <option value="Copyright Infringement">Copyright Infringement</option>
                    <option value="Misleading Information">Misleading Information</option>
                    <option value="Safety Concerns">Safety Concerns</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                
                <div className="report-form-group">
                  <label htmlFor="reportDescription">Additional Details (Optional)</label>
                  <textarea
                    id="reportDescription"
                    value={reportDescription}
                    onChange={(e) => setReportDescription(e.target.value)}
                    className="report-form-control"
                    rows="4"
                    placeholder="Provide any additional information that might help us understand your concern..."
                  />
                </div>
              </div>
              <div className="report-modal-footer">
                <button type="button" className="btn-secondary" onClick={() => setShowReportModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Submit Report
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventDetailPage;
