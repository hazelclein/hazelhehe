import React, { useState, useEffect } from 'react';
import './PaymentSuccessPage.css';
import api from '../services/api';

const PaymentSuccessPage = ({ eventId }) => {
  const [user, setUser] = useState(null);
  const [event, setEvent] = useState(null);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    const currentUser = api.auth.getCurrentUser();
    
    if (!isAuthenticated || !currentUser) {
      alert('Anda harus login terlebih dahulu!');
      window.location.hash = 'login';
      return;
    }
    
    setUser(currentUser);
    
    // Fetch event data
    const fetchEventData = async () => {
      try {
        const response = await api.events.getById(eventId);
        
        if (!response) {
          throw new Error('Event tidak ditemukan');
        }
        
        setEvent(response);
      } catch (error) {
        console.error('Error fetching event data:', error);
        alert(`Error: ${error.message}`);
      } finally {
        setLoading(false);
      }
    };
    
    if (eventId) {
      fetchEventData();
    } else {
      setLoading(false);
    }
  }, [eventId]);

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

  const handleBackToEvents = () => {
    window.location.hash = 'events';
  };

  const handleDownloadTicket = () => {
    // Create a printable ticket view
    const printContent = `
      <html>
        <head>
          <title>Ticket - ${event.title}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              max-width: 800px; 
              margin: 0 auto; 
              padding: 20px;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: #333;
            }
            .ticket-container {
              background: white;
              border-radius: 15px;
              padding: 30px;
              box-shadow: 0 10px 30px rgba(0,0,0,0.2);
              text-align: center;
            }
            .ticket-header {
              border-bottom: 2px solid #667eea;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .ticket-title {
              color: #667eea;
              font-size: 28px;
              margin: 0;
            }
            .event-title {
              font-size: 24px;
              margin: 20px 0;
              color: #2c3e50;
            }
            .ticket-details {
              text-align: left;
              margin: 30px 0;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              padding: 10px 0;
              border-bottom: 1px solid #eee;
            }
            .detail-label {
              font-weight: bold;
              color: #7f8c8d;
            }
            .detail-value {
              font-weight: normal;
              color: #2c3e50;
            }
            .qr-code {
              margin: 30px 0;
              padding: 15px;
              background: #f8f9fa;
              border-radius: 10px;
              display: inline-block;
            }
            .footer {
              margin-top: 30px;
              font-size: 14px;
              color: #7f8c8d;
            }
          </style>
        </head>
        <body>
          <div class="ticket-container">
            <div class="ticket-header">
              <h1 class="ticket-title">🎟️ EVENT TICKET</h1>
            </div>
            
            <h2 class="event-title">${event.title}</h2>
            
            <div class="ticket-details">
              <div class="detail-row">
                <span class="detail-label">Ticket ID:</span>
                <span class="detail-value">TKT${Date.now().toString().slice(-6)}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Purchaser:</span>
                <span class="detail-value">${user.full_name}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Email:</span>
                <span class="detail-value">${user.email}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Event Date:</span>
                <span class="detail-value">${event.date} at ${event.time}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Location:</span>
                <span class="detail-value">${event.location}</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Ticket Type:</span>
                <span class="detail-value">Regular</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Quantity:</span>
                <span class="detail-value">1</span>
              </div>
              <div class="detail-row">
                <span class="detail-label">Payment Status:</span>
                <span class="detail-value">Completed</span>
              </div>
            </div>
            
            <div class="qr-code">
              <div>🎫 QR CODE PLACEHOLDER 🎫</div>
              <div style="font-size: 12px; margin-top: 10px;">Scan at event entrance</div>
            </div>
            
            <div class="footer">
              <p>Thank you for your purchase! Please bring this ticket to the event.</p>
              <p>This ticket is non-refundable and non-transferable.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  if (loading) {
    return (
      <div className="payment-success-page">
        <div className="loading-container">
          <p>Loading payment confirmation...</p>
        </div>
      </div>
    );
  }

  if (!eventId) {
    return (
      <div className="payment-success-page">
        <div className="error-container">
          <p>Invalid URL. Event ID tidak ditemukan.</p>
          <p>Pastikan Anda mengakses halaman ini melalui proses pembayaran yang benar.</p>
          <button onClick={handleBackToEvents} className="btn-back">Back to Events</button>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="payment-success-page">
        <div className="error-container">
          <p>Event not found</p>
          <button onClick={handleBackToEvents} className="btn-back">Back to Events</button>
        </div>
      </div>
    );
  }

  return (
    <div className="payment-success-page">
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
          <div className="logo">
            <div className="logo-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="logo-text">EVENTIFY</span>
          </div>
          <nav className="nav">
            <a href="#home">Home</a>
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

      {/* Main Content */}
      <section className="payment-success-content">
        <div className="container">
          <div className="success-card">
            <div className="success-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" fill="#4CAF50" stroke="white" strokeWidth="2"/>
                <path d="M8 12l3 3l5-6" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            
            <h1 className="success-title">Payment Successful!</h1>
            <p className="success-subtitle">Thank you for your purchase. Your payment has been processed successfully.</p>
            
            {/* Event Info */}
            <div className="event-info">
              <div className="event-image">
                <img src={event.image || 'https://placehold.co/300x200'} alt={event.title} />
              </div>
              <div className="event-details">
                <h2 className="event-title">{event.title}</h2>
                <p className="event-description">{event.description}</p>
                <div className="event-meta">
                  <div className="meta-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 7V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>{event.date} at {event.time}</span>
                  </div>
                  <div className="meta-item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17.6569 16.6569C16.7202 17.5935 14.7616 19 12 19C9.23844 19 7.27976 17.5935 6.34315 16.6569M12 12C13.1046 12 14 11.1046 14 10C14 8.89543 13.1046 8 12 8C10.8954 8 10 8.89543 10 10C10 11.1046 10.8954 12 12 12ZM12 19V21M12 3V5M5.63604 5.63604L7.05025 7.05025M18.364 18.364L16.9497 16.9497M5.63604 18.364L7.05025 16.9497M18.364 5.63604L16.9497 7.05025" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>{event.location}</span>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Ticket Info */}
            <div className="ticket-info">
              <h3>Ticket Information</h3>
              <div className="ticket-details">
                <div className="detail-row">
                  <span className="detail-label">Ticket ID:</span>
                  <span className="detail-value">TKT{Date.now().toString().slice(-6)}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Purchaser:</span>
                  <span className="detail-value">{user.full_name}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{user.email}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Ticket Type:</span>
                  <span className="detail-value">Regular</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Quantity:</span>
                  <span className="detail-value">1</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Total Price:</span>
                  <span className="detail-value">{event.price}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Payment Method:</span>
                  <span className="detail-value">Credit Card</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Payment Status:</span>
                  <span className="detail-value">Completed</span>
                </div>
              </div>
            </div>
            
            {/* Actions */}
            <div className="success-actions">
              <button className="btn-primary" onClick={handleDownloadTicket}>
                Download Ticket
              </button>
              <button onClick={handleBackToEvents} className="btn-secondary">
                Browse More Events
              </button>
              <a href="#my-tickets" className="btn-secondary">
                View My Tickets
              </a>
            </div>
          </div>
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

export default PaymentSuccessPage;