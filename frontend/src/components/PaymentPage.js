import React, { useState, useEffect } from 'react';
import './PaymentPage.css';
import api from '../services/api';
import { formatCurrency, getCurrencySymbol } from '../utils/currencyFormatter';

const PaymentPage = ({ eventId }) => {
  const [selectedTicketType, setSelectedTicketType] = useState('regular');
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState('');
  const [selectedEWallet, setSelectedEWallet] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [paymentDetails, setPaymentDetails] = useState({
    ewalletNumber: '',
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCVV: ''
  });
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: ''
  });
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  // Check authentication and fetch event on mount
  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    const currentUser = api.auth.getCurrentUser();
    
    if (!isAuthenticated) {
      alert('Anda harus login terlebih dahulu untuk mengakses halaman pembayaran!');
      window.location.hash = 'login';
      return;
    }

    // Security check: Block admin from accessing payment page
    if (currentUser && currentUser.role === 'admin') {
      alert('Admin accounts cannot access this page. Please use regular user account.');
      window.location.hash = 'admin/dashboard';
      return;
    }

    // Pre-fill form with user data
    if (currentUser) {
      setUser(currentUser);
      setFormData({
        fullName: currentUser.full_name || '',
        email: currentUser.email || '',
        phone: ''
      });
    }

    // Fetch event data
    fetchEventData();
  }, [eventId]);

  const fetchEventData = async () => {
    try {
      setLoading(true);
      const response = await api.events.getById(eventId);
      setEvent(response);
    } catch (error) {
      console.error('Error fetching event:', error);
      alert('Failed to load event data');
      window.location.hash = 'events';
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

  const formatPrice = (amount) => {
    // Use currency from event data
    const currencyCode = event?.currency || 'USD';
    return formatCurrency(amount, currencyCode);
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

  // Show loading state
  if (loading) {
    return (
      <div className="payment-page">
        <div className="loading-container">
          <p>Loading payment page...</p>
        </div>
      </div>
    );
  }

  // Show error if event not found
  if (!event) {
    return (
      <div className="payment-page">
        <div className="error-container">
          <p>Event not found</p>
          <a href="#events" className="btn-back">Back to Events</a>
        </div>
      </div>
    );
  }

  // E-Wallet providers
  const ewalletProviders = [
    { id: 'gopay', name: 'GoPay', logo: '🟢' },
    { id: 'ovo', name: 'OVO', logo: '🟣' },
    { id: 'dana', name: 'DANA', logo: '🔵' },
    { id: 'shopeepay', name: 'ShopeePay', logo: '🟠' },
    { id: 'linkaja', name: 'LinkAja', logo: '🔴' }
  ];

  // Bank Transfer - Admin's bank accounts
  const bankAccounts = [
    { id: 'bca', name: 'BCA', accountNumber: '1234567890', accountName: 'Eventify Admin' },
    { id: 'mandiri', name: 'Mandiri', accountNumber: '0987654321', accountName: 'Eventify Admin' },
    { id: 'bni', name: 'BNI', accountNumber: '5555666677', accountName: 'Eventify Admin' },
    { id: 'bri', name: 'BRI', accountNumber: '8888999900', accountName: 'Eventify Admin' }
  ];

  const paymentMethods = [
    {
      id: 'ewallet',
      name: 'E-Wallet',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="2" y="5" width="20" height="14" rx="2" stroke="currentColor" strokeWidth="2"/>
          <path d="M2 10h20" stroke="currentColor" strokeWidth="2"/>
        </svg>
      )
    },
    {
      id: 'bank-transfer',
      name: 'Bank Transfer',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" stroke="currentColor" strokeWidth="2"/>
          <polyline points="9 22 9 12 15 12 15 22" stroke="currentColor" strokeWidth="2"/>
        </svg>
      )
    },
    {
      id: 'credit-card',
      name: 'Credit / Debit Card',
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="1" y="4" width="22" height="16" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <line x1="1" y1="10" x2="23" y2="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )
    }
  ];

  const selectedTicket = ticketTypes.find(t => t.id === selectedTicketType);
  const subtotal = selectedTicket ? selectedTicket.price * ticketQuantity : 0;
  const serviceFee = subtotal * 0.05; // 5% service fee
  const total = subtotal + serviceFee;

  const handleQuantityChange = (change) => {
    const newQuantity = ticketQuantity + change;
    if (newQuantity >= 1 && newQuantity <= 10) {
      setTicketQuantity(newQuantity);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePaymentDetailsChange = (e) => {
    const { name, value } = e.target;
    setPaymentDetails(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePaymentMethodClick = (methodId) => {
    setSelectedPayment(methodId);
    // Reset selections when changing payment method
    setSelectedEWallet('');
    setSelectedBank('');
    setPaymentDetails({
      ewalletNumber: '',
      cardNumber: '',
      cardName: '',
      cardExpiry: '',
      cardCVV: ''
    });
  };

  const handlePayment = async (e) => {
    e.preventDefault();
    if (!selectedPayment) {
      alert('Please select a payment method');
      return;
    }
    
    // Check if event is available
    if (!event) {
      console.error('Event is not available');
      alert('Error: Event tidak ditemukan. Silakan coba lagi.');
      return;
    }
    
    console.log('Payment:', {
      event: event.id,
      ticketType: selectedTicketType,
      quantity: ticketQuantity,
      total,
      paymentMethod: selectedPayment,
      customerInfo: formData
    });
    // Redirect to payment success page
    if (!event?.id) {
      console.error('Event ID is missing! Cannot redirect to payment success page');
      alert('Error: Event ID tidak ditemukan. Silakan coba lagi.');
      return;
    }
    
    // Create booking record
    const bookingData = {
      user_id: user.id,
      event_id: event.id,
      ticket_type: selectedTicketType,
      quantity: ticketQuantity,
      total_price: total,
      payment_method: selectedPayment,
      payment_status: 'completed'
    };
    
    try {
      await api.bookings.create(bookingData);
      
      // Simulate payment processing
      setTimeout(() => {
        window.location.hash = `payment-success/${event.id}`;
      }, 1000);
    } catch (error) {
      console.error('Error creating booking:', error);
      alert('Error: Failed to create booking. Please try again.');
    }
  };

  return (
    <div className="payment-page">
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
            <span className="logo-text">EVENTIFY</span>
          </a>
          <div className="header-actions">
            {user ? (
              <div className="user-menu">
                <button className="user-button" onClick={() => setShowDropdown(!showDropdown)}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <span>{user.full_name || user.username}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                </button>
                {showDropdown && (
                  <div className="user-dropdown">
                    <div className="dropdown-header">
                      <p className="dropdown-name">{user.full_name}</p>
                      <p className="dropdown-email">{user.email}</p>
                    </div>
                    <div className="dropdown-divider"></div>
                    <button className="dropdown-item" onClick={() => window.location.hash = 'settings'}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <path d="M12 1v6m0 6v6M5.64 5.64l4.24 4.24m4.24 4.24l4.24 4.24M1 12h6m6 0h6M5.64 18.36l4.24-4.24m4.24-4.24l4.24-4.24" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Settings
                    </button>
                    <button onClick={handleLogout} className="dropdown-item">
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
                <a href="#register" className="btn-signin">Sign In</a>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Back Button */}
      <div className="back-section">
        <div className="container">
          <a href={`#event-detail/${event.id}`} className="btn-back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Back to Event Details
          </a>
        </div>
      </div>

      {/* Main Content */}
      <section className="payment-content">
        <div className="container">
          <h1 className="page-title">Complete Your Booking</h1>
          
          <div className="payment-layout">
            {/* Left Column - Form */}
            <div className="payment-form-section">
              <form onSubmit={handlePayment}>
                {/* Customer Information */}
                <div className="form-section">
                  <h2 className="form-section-title">Contact Information</h2>
                  <div className="form-grid">
                    <div className="form-group">
                      <label htmlFor="fullName">Full Name *</label>
                      <input
                        type="text"
                        id="fullName"
                        name="fullName"
                        placeholder="John Doe"
                        value={formData.fullName}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="email">Email Address *</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="phone">Phone Number *</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        placeholder="+1 234 567 8900"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                      />
                    </div>
                  </div>
                </div>

                {/* Ticket Selection */}
                <div className="form-section">
                  <h2 className="form-section-title">Select Tickets</h2>
                  <div className="ticket-selection">
                    {ticketTypes.map(ticket => (
                      <div
                        key={ticket.id}
                        className={`ticket-option ${selectedTicketType === ticket.id ? 'active' : ''}`}
                        onClick={() => setSelectedTicketType(ticket.id)}
                      >
                        <div className="ticket-option-info">
                          <div className="ticket-option-name">{ticket.name}</div>
                        </div>
                        <div className="ticket-option-price">{formatPrice(ticket.price)}</div>
                      </div>
                    ))}
                  </div>

                  <div className="quantity-section">
                    <label className="quantity-label">Number of Tickets</label>
                    <div className="quantity-controls">
                      <button
                        type="button"
                        className="quantity-btn"
                        onClick={() => handleQuantityChange(-1)}
                        disabled={ticketQuantity <= 1}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                      <span className="quantity-value">{ticketQuantity}</span>
                      <button
                        type="button"
                        className="quantity-btn"
                        onClick={() => handleQuantityChange(1)}
                        disabled={ticketQuantity >= 10}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="form-section">
                  <h2 className="form-section-title">Payment Method</h2>
                  <div className="payment-methods">
                    {paymentMethods.map(method => (
                      <div key={method.id} className="payment-method-wrapper">
                        <div
                          className={`payment-method-option ${selectedPayment === method.id ? 'active' : ''}`}
                          onClick={() => handlePaymentMethodClick(method.id)}
                        >
                          <div className="payment-method-icon">{method.icon}</div>
                          <div className="payment-method-name">{method.name}</div>
                          <div className="payment-method-check">
                            {selectedPayment === method.id && (
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                            )}
                          </div>
                        </div>

                        {/* E-Wallet Expansion */}
                        {selectedPayment === 'ewallet' && method.id === 'ewallet' && (
                          <div className="payment-expansion">
                            <h4 className="expansion-title">Select E-Wallet Provider</h4>
                            <div className="ewallet-providers">
                              {ewalletProviders.map(provider => (
                                <div
                                  key={provider.id}
                                  className={`ewallet-provider ${selectedEWallet === provider.id ? 'active' : ''}`}
                                  onClick={() => setSelectedEWallet(provider.id)}
                                >
                                  <span className="provider-logo">{provider.logo}</span>
                                  <span className="provider-name">{provider.name}</span>
                                  {selectedEWallet === provider.id && (
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  )}
                                </div>
                              ))}
                            </div>
                            {selectedEWallet && (
                              <div className="ewallet-form">
                                <label className="form-label">Phone Number / E-Wallet Number</label>
                                <input
                                  type="text"
                                  name="ewalletNumber"
                                  className="form-input"
                                  placeholder="08xxxxxxxxxx"
                                  value={paymentDetails.ewalletNumber}
                                  onChange={handlePaymentDetailsChange}
                                />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Bank Transfer Expansion */}
                        {selectedPayment === 'bank-transfer' && method.id === 'bank-transfer' && (
                          <div className="payment-expansion">
                            <h4 className="expansion-title">Select Bank</h4>
                            <div className="bank-accounts">
                              {bankAccounts.map(bank => (
                                <div
                                  key={bank.id}
                                  className={`bank-account ${selectedBank === bank.id ? 'active' : ''}`}
                                  onClick={() => setSelectedBank(bank.id)}
                                >
                                  <div className="bank-info">
                                    <div className="bank-name">{bank.name}</div>
                                    {selectedBank === bank.id && (
                                      <div className="bank-details">
                                        <div className="bank-detail-row">
                                          <span className="detail-label">Account Number:</span>
                                          <span className="detail-value">{bank.accountNumber}</span>
                                        </div>
                                        <div className="bank-detail-row">
                                          <span className="detail-label">Account Name:</span>
                                          <span className="detail-value">{bank.accountName}</span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                  {selectedBank === bank.id && (
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                      <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                                    </svg>
                                  )}
                                </div>
                              ))}
                            </div>
                            {selectedBank && (
                              <div className="bank-transfer-note">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                                  <line x1="12" y1="16" x2="12" y2="12" stroke="currentColor" strokeWidth="2"/>
                                  <line x1="12" y1="8" x2="12.01" y2="8" stroke="currentColor" strokeWidth="2"/>
                                </svg>
                                <span>Please transfer the exact amount to the account above</span>
                              </div>
                            )}
                          </div>
                        )}

                        {/* Credit Card Expansion */}
                        {selectedPayment === 'credit-card' && method.id === 'credit-card' && (
                          <div className="payment-expansion">
                            <h4 className="expansion-title">Card Information</h4>
                            <div className="card-form">
                              <div className="form-group">
                                <label className="form-label">Card Number</label>
                                <input
                                  type="text"
                                  name="cardNumber"
                                  className="form-input"
                                  placeholder="1234 5678 9012 3456"
                                  maxLength="19"
                                  value={paymentDetails.cardNumber}
                                  onChange={handlePaymentDetailsChange}
                                />
                              </div>
                              <div className="form-group">
                                <label className="form-label">Cardholder Name</label>
                                <input
                                  type="text"
                                  name="cardName"
                                  className="form-input"
                                  placeholder="JOHN DOE"
                                  value={paymentDetails.cardName}
                                  onChange={handlePaymentDetailsChange}
                                />
                              </div>
                              <div className="form-row">
                                <div className="form-group">
                                  <label className="form-label">Expiry Date</label>
                                  <input
                                    type="text"
                                    name="cardExpiry"
                                    className="form-input"
                                    placeholder="MM/YY"
                                    maxLength="5"
                                    value={paymentDetails.cardExpiry}
                                    onChange={handlePaymentDetailsChange}
                                  />
                                </div>
                                <div className="form-group">
                                  <label className="form-label">CVV</label>
                                  <input
                                    type="text"
                                    name="cardCVV"
                                    className="form-input"
                                    placeholder="123"
                                    maxLength="3"
                                    value={paymentDetails.cardCVV}
                                    onChange={handlePaymentDetailsChange}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <button type="submit" className="btn-complete-payment">
                  Complete Payment
                </button>
              </form>
            </div>

            {/* Right Column - Order Summary */}
            <div className="order-summary-section">
              <div className="order-summary-card">
                <h3 className="summary-title">Order Summary</h3>
                
                <div className="event-summary">
                  <img src={event.image} alt={event.title} className="event-summary-image" />
                  <div className="event-summary-info">
                    <h4>{event.title}</h4>
                    <div className="event-summary-meta">
                      <div className="meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                          <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                          <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
                          <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        <span>{formatDate(event.date)}</span>
                      </div>
                      <div className="meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        <span>{event.location}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="price-breakdown">
                  <div className="price-item">
                    <span>{selectedTicket?.name} × {ticketQuantity}</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="price-item">
                    <span>Service Fee (5%)</span>
                    <span>{formatPrice(serviceFee)}</span>
                  </div>
                  <div className="price-item total">
                    <span>Total</span>
                    <span>{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="security-note">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span>Your payment information is secure and encrypted</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default PaymentPage;
