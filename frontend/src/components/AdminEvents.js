import React, { useState, useEffect } from 'react';
import './AdminEvents.css';
import api from '../services/api';

const AdminEvents = () => {
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    date: '',
    time: '',
    location: '',
    image: '',
    price: '',
    featured: false
  });
  const [showAttendeesModal, setShowAttendeesModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [attendees, setAttendees] = useState([]);
  const [attendeesLoading, setAttendeesLoading] = useState(false);
  const [currency, setCurrency] = useState('USD');
  const [priceAmount, setPriceAmount] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [locationSuggestions, setLocationSuggestions] = useState([]);
  const [showLocationSuggestions, setShowLocationSuggestions] = useState(false);
  
  // Ticket pricing state
  const [ticketPrices, setTicketPrices] = useState({
    regular: '',
    vip: '',
    premium: ''
  });

  // Daftar mata uang
  const currencies = [
    { code: 'USD', symbol: '$', name: 'US Dollar' },
    { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
    { code: 'EUR', symbol: '€', name: 'Euro' },
    { code: 'GBP', symbol: '£', name: 'British Pound' },
    { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
    { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
    { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
    { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
    { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
    { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' }
  ];

  // Daftar lokasi populer
  const popularLocations = [
    // Indonesia - Kota
    'Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Semarang', 'Makassar', 'Palembang', 'Tangerang',
    'Depok', 'Bekasi', 'Bogor', 'Yogyakarta', 'Malang', 'Batam', 'Pekanbaru', 'Bandar Lampung',
    'Padang', 'Denpasar', 'Samarinda', 'Banjarmasin', 'Pontianak', 'Manado', 'Balikpapan',
    // Indonesia - Provinsi
    'DKI Jakarta', 'Jawa Barat', 'Jawa Tengah', 'Jawa Timur', 'Banten', 'DI Yogyakarta',
    'Bali', 'Sumatera Utara', 'Sumatera Barat', 'Sumatera Selatan', 'Kalimantan Timur',
    'Sulawesi Selatan', 'Sulawesi Utara', 'Riau', 'Kepulauan Riau', 'Aceh',
    // Negara Asia
    'Singapore', 'Malaysia', 'Thailand', 'Philippines', 'Vietnam', 'Japan', 'South Korea',
    'China', 'Hong Kong', 'Taiwan', 'India', 'Dubai', 'Saudi Arabia',
    // Negara Lain
    'United States', 'United Kingdom', 'Australia', 'Canada', 'Germany', 'France',
    'Netherlands', 'Italy', 'Spain', 'New Zealand'
  ];

  useEffect(() => {
    // Check authentication
    const isAuthenticated = api.auth.isAuthenticated();
    const currentUser = api.auth.getCurrentUser();

    if (!isAuthenticated || !currentUser || currentUser.role !== 'admin') {
      window.location.hash = 'admin/login';
      return;
    }

    setUser(currentUser);
    fetchEvents();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const cats = await api.categories.getAll();
      setCategories(Array.isArray(cats) ? cats : []);
      // Set default category if available
      if (cats.length > 0 && !formData.category) {
        setFormData(prev => ({ ...prev, category: cats[0].slug }));
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
      // Fallback to default categories
      setCategories([
        { id: 1, name: 'Music', slug: 'music' },
        { id: 2, name: 'Sports', slug: 'sports' },
        { id: 3, name: 'Art & Culture', slug: 'art' },
        { id: 4, name: 'Technology', slug: 'technology' },
        { id: 5, name: 'Food & Drink', slug: 'food' },
        { id: 6, name: 'Conference', slug: 'conference' },
        { id: 7, name: 'Entertainment', slug: 'entertainment' },
      ]);
      if (!formData.category) {
        setFormData(prev => ({ ...prev, category: 'music' }));
      }
    }
  };

  // Auto-update price when ticket prices change
  useEffect(() => {
    updatePriceFromTickets(currency);
  }, [ticketPrices.regular, ticketPrices.vip, ticketPrices.premium, currency]);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await api.events.getAll();
      setEvents(response);
    } catch (error) {
      console.error('Error fetching events:', error);
      alert('Failed to fetch events');
    } finally {
      setLoading(false);
    }
  };

  const fetchEventAttendees = async (eventId, eventTitle) => {
    try {
      setAttendeesLoading(true);
      const response = await api.bookings.getByEventId(eventId);
      setAttendees(response.bookings || []);
      setSelectedEvent({ id: eventId, title: eventTitle });
      setShowAttendeesModal(true);
    } catch (error) {
      console.error('Error fetching event attendees:', error);
      alert('Failed to fetch event attendees');
    } finally {
      setAttendeesLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleLocationChange = (e) => {
    const value = e.target.value;
    setFormData(prev => ({
      ...prev,
      location: value
    }));

    // Get text after last comma (for searching city/country)
    const lastCommaIndex = value.lastIndexOf(',');
    const searchText = lastCommaIndex > -1 
      ? value.substring(lastCommaIndex + 1).trim() 
      : value.trim();

    // Filter suggestions based on text after comma
    if (searchText.length >= 2) {
      const filtered = popularLocations.filter(loc =>
        loc.toLowerCase().includes(searchText.toLowerCase())
      );
      setLocationSuggestions(filtered.slice(0, 8)); // Max 8 suggestions
      setShowLocationSuggestions(filtered.length > 0);
    } else {
      setLocationSuggestions([]);
      setShowLocationSuggestions(false);
    }
  };

  const selectLocation = (location) => {
    const currentValue = formData.location;
    const lastCommaIndex = currentValue.lastIndexOf(',');
    
    let newValue;
    if (lastCommaIndex > -1) {
      // Replace text after comma with selected location
      const beforeComma = currentValue.substring(0, lastCommaIndex + 1);
      newValue = `${beforeComma} ${location}`;
    } else {
      // No comma yet, just use the location
      newValue = location;
    }

    setFormData(prev => ({
      ...prev,
      location: newValue
    }));
    setShowLocationSuggestions(false);
    setLocationSuggestions([]);
  };

  const closeAttendeesModal = () => {
    setShowAttendeesModal(false);
    setSelectedEvent(null);
    setAttendees([]);
  };

  const handleTimeChange = (type, value) => {
    if (type === 'start') {
      setStartTime(value);
    } else {
      setEndTime(value);
    }

    // Update formData.time with formatted time range
    const start = type === 'start' ? value : startTime;
    const end = type === 'end' ? value : endTime;
    
    if (start && end) {
      setFormData(prev => ({
        ...prev,
        time: `${start} - ${end}`
      }));
    } else if (start) {
      setFormData(prev => ({
        ...prev,
        time: start
      }));
    }
  };

  const handleCurrencyChange = (newCurrency) => {
    setCurrency(newCurrency);
    // Update formData.price based on lowest ticket price
    updatePriceFromTickets(newCurrency);
  };

  const updatePriceFromTickets = (curr) => {
    // Get the lowest price from ticket prices
    const prices = [
      ticketPrices.regular ? parseFloat(ticketPrices.regular) : Infinity,
      ticketPrices.vip ? parseFloat(ticketPrices.vip) : Infinity,
      ticketPrices.premium ? parseFloat(ticketPrices.premium) : Infinity
    ];
    
    const lowestPrice = Math.min(...prices);
    
    if (lowestPrice !== Infinity) {
      const currencyObj = currencies.find(c => c.code === curr);
      const formattedPrice = `From ${currencyObj.symbol}${lowestPrice}`;
      setFormData(prev => ({
        ...prev,
        price: formattedPrice
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        price: ''
      }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }

      setImageFile(file);

      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData(prev => ({
          ...prev,
          image: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setFormData(prev => ({
      ...prev,
      image: ''
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Prepare event data with currency and ticket_prices
      const eventData = {
        ...formData,
        currency: currency,
        ticket_prices: {
          regular: ticketPrices.regular ? parseFloat(ticketPrices.regular) : null,
          vip: ticketPrices.vip ? parseFloat(ticketPrices.vip) : null,
          premium: ticketPrices.premium ? parseFloat(ticketPrices.premium) : null
        }
      };
      
      if (editingEvent) {
        // Update existing event
        await api.events.update(editingEvent.id, eventData);
        alert('Event updated successfully!');
      } else {
        // Create new event
        await api.events.create(eventData);
        alert('Event created successfully!');
      }
      
      setShowModal(false);
      setEditingEvent(null);
      resetForm();
      fetchEvents();
    } catch (error) {
      console.error('Error saving event:', error);
      alert('Failed to save event');
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      category: event.category,
      date: event.date,
      time: event.time,
      location: event.location,
      image: event.image,
      price: event.price,
      featured: event.featured
    });
    
    // Parse time range if exists
    if (event.time && event.time.includes('-')) {
      const [start, end] = event.time.split('-').map(t => t.trim());
      setStartTime(start);
      setEndTime(end);
    } else if (event.time) {
      setStartTime(event.time);
      setEndTime('');
    }

    // Load currency from event (default to USD if not set)
    if (event.currency) {
      setCurrency(event.currency);
    } else {
      // Try to parse from price string for backward compatibility
      if (event.price) {
        const priceMatch = event.price.match(/From\s+([^\d]+)([\d,]+)/);
        if (priceMatch) {
          const symbol = priceMatch[1].trim();
          const foundCurrency = currencies.find(c => c.symbol === symbol);
          if (foundCurrency) {
            setCurrency(foundCurrency.code);
          }
        }
      }
    }
    
    // Load ticket prices from event
    if (event.ticket_prices) {
      setTicketPrices({
        regular: event.ticket_prices.regular || '',
        vip: event.ticket_prices.vip || '',
        premium: event.ticket_prices.premium || ''
      });
    } else {
      // Reset to empty if no ticket prices
      setTicketPrices({
        regular: '',
        vip: '',
        premium: ''
      });
    }
    
    setImagePreview(event.image);
    setImageFile(null);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event?')) {
      return;
    }

    try {
      await api.events.delete(id);
      alert('Event deleted successfully!');
      fetchEvents();
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Failed to delete event');
    }
  };

  const resetForm = () => {
    const defaultCategory = categories.length > 0 && categories[0].slug ? categories[0].slug : '';
    setFormData({
      title: '',
      description: '',
      category: defaultCategory,
      date: '',
      time: '',
      location: '',
      image: '',
      price: '',
      featured: false
    });
    setImageFile(null);
    setImagePreview(null);
    setStartTime('');
    setEndTime('');
    setCurrency('USD');
    setPriceAmount('');
    setTicketPrices({
      regular: '',
      vip: '',
      premium: ''
    });
  };

  const handleLogout = () => {
    api.auth.logout();
    window.location.hash = 'admin/login';
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'all' || event.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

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
          <a href="#admin/events" className="admin-nav-item active">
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
            <h1>Events Management</h1>
            <p>Manage all events and their details</p>
          </div>
          <button className="admin-btn-primary" onClick={() => {
            resetForm();
            setEditingEvent(null);
            setShowModal(true);
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2"/>
              <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Add New Event
          </button>
        </header>

        {/* Filters */}
        <div className="admin-filters">
          <div className="admin-search-box">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
              <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <input
              type="text"
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="admin-filter-select"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="all">All Categories</option>
            {categories.filter(cat => cat.is_active !== false).map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </select>
        </div>

        {/* Events Table */}
        <div className="admin-table-container">
          {loading ? (
            <div className="admin-loading">Loading events...</div>
          ) : filteredEvents.length === 0 ? (
            <div className="admin-empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
                <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
              </svg>
              <h3>No events found</h3>
              <p>Create your first event to get started</p>
            </div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Category</th>
                  <th>Date & Time</th>
                  <th>Location</th>
                  <th>Price</th>
                  <th>Attendees</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEvents.map(event => (
                  <tr key={event.id}>
                    <td>
                      <div className="admin-event-cell">
                        <img 
                          src={event.image || 'https://via.placeholder.com/60x60?text=No+Image'} 
                          alt={event.title}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://via.placeholder.com/60x60?text=No+Image';
                          }}
                        />
                        <div>
                          <p className="admin-event-title">{event.title}</p>
                          <p className="admin-event-desc">{event.description?.substring(0, 50)}...</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`admin-badge admin-badge-${event.category}`}>
                        {event.category}
                      </span>
                    </td>
                    <td>
                      <div className="admin-date-cell">
                        <p>{new Date(event.date).toLocaleDateString()}</p>
                        <p className="admin-time">{event.time}</p>
                      </div>
                    </td>
                    <td>{event.location}</td>
                    <td className="admin-price">{event.price}</td>
                    <td>{event.attendees}</td>
                    <td>
                      {event.featured ? (
                        <span className="admin-badge admin-badge-featured">Featured</span>
                      ) : (
                        <span className="admin-badge admin-badge-regular">Regular</span>
                      )}
                    </td>
                    <td>
                      <div className="admin-actions">
                        <button 
                          className="admin-btn-icon admin-btn-view"
                          onClick={() => fetchEventAttendees(event.id, event.title)}
                          title="View Attendees"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" stroke="currentColor" strokeWidth="2"/>
                            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                        </button>
                        <button 
                          className="admin-btn-icon admin-btn-edit"
                          onClick={() => handleEdit(event)}
                          title="Edit"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2"/>
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                        </button>
                        <button 
                          className="admin-btn-icon admin-btn-delete"
                          onClick={() => handleDelete(event.id)}
                          title="Delete"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2"/>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>

      {/* Modal */}
      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingEvent ? 'Edit Event' : 'Create New Event'}</h2>
              <button className="admin-modal-close" onClick={() => setShowModal(false)}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="admin-modal-form">
              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Event Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter event title"
                  />
                </div>
                <div className="admin-form-group">
                  <label>Category *</label>
                  <select name="category" value={formData.category} onChange={handleInputChange} required>
                    <option value="">Select a category</option>
                    {categories.filter(cat => cat.is_active !== false).map((category) => (
                      <option key={category.id} value={category.slug}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="admin-form-group">
                <label>Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  required
                  rows="3"
                  placeholder="Enter event description"
                />
              </div>

              <div className="admin-form-row">
                <div className="admin-form-group">
                  <label>Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                  />
                </div>
              </div>

              <div className="admin-form-group">
                <label>Event Time *</label>
                <div className="admin-time-picker-group">
                  <div className="admin-time-picker">
                    <label>Start Time</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => handleTimeChange('start', e.target.value)}
                      required
                    />
                  </div>
                  <div className="admin-time-separator">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2"/>
                      <polyline points="12 5 19 12 12 19" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </div>
                  <div className="admin-time-picker">
                    <label>End Time</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => handleTimeChange('end', e.target.value)}
                      required
                    />
                  </div>
                </div>
                {formData.time && (
                  <p className="admin-time-preview">
                    Preview: {formData.time}
                  </p>
                )}
              </div>

              <div className="admin-form-group">
                <label>Location *</label>
                <div className="admin-location-autocomplete">
                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleLocationChange}
                    onFocus={() => formData.location.length >= 2 && setShowLocationSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowLocationSuggestions(false), 200)}
                    required
                    placeholder="e.g., Central Park, New York or Gedung Sate, Bandung"
                  />
                  {showLocationSuggestions && locationSuggestions.length > 0 && (
                    <div className="admin-location-suggestions">
                      {locationSuggestions.map((location, index) => (
                        <div
                          key={index}
                          className="admin-location-suggestion-item"
                          onClick={() => selectLocation(location)}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" stroke="currentColor" strokeWidth="2"/>
                            <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          {location}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <p className="admin-location-hint">
                  💡 Ketik nama kota/negara (min 2 huruf), lalu tambahkan detail lokasi. Contoh: "Bandung" → "Gedung Sate, Bandung"
                </p>
              </div>

              <div className="admin-form-group">
                <label>Event Image *</label>
                <div className="admin-image-upload">
                  {imagePreview ? (
                    <div className="admin-image-preview">
                      <img src={imagePreview} alt="Preview" />
                      <button 
                        type="button" 
                        className="admin-image-remove"
                        onClick={removeImage}
                      >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                          <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <label className="admin-image-upload-label">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        style={{ display: 'none' }}
                      />
                      <div className="admin-image-upload-content">
                        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                          <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor"/>
                          <polyline points="21 15 16 10 5 21" stroke="currentColor" strokeWidth="2"/>
                        </svg>
                        <p>Click to upload image</p>
                        <span>PNG, JPG, GIF up to 5MB</span>
                      </div>
                    </label>
                  )}
                </div>
              </div>

              {/* Ticket Pricing Section */}
              <div className="admin-form-section">
                <h3 className="admin-section-title">Ticket Pricing</h3>
                <p className="admin-section-subtitle">Set prices for different ticket types</p>
                
                {/* Currency Selector */}
                <div className="admin-form-group" style={{ marginBottom: '20px' }}>
                  <label>Currency *</label>
                  <select 
                    className="admin-currency-select"
                    value={currency}
                    onChange={(e) => handleCurrencyChange(e.target.value)}
                    style={{ width: '100%', maxWidth: '300px' }}
                  >
                    {currencies.map(curr => (
                      <option key={curr.code} value={curr.code}>
                        {curr.symbol} {curr.name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="admin-ticket-pricing-grid">
                  {/* Regular Ticket */}
                  <div className="admin-ticket-price-card">
                    <div className="admin-ticket-header">
                      <span className="admin-ticket-icon">🎫</span>
                      <h4>Regular Ticket</h4>
                    </div>
                    <div className="admin-price-input-wrapper">
                      <span className="admin-currency-symbol">
                        {currencies.find(c => c.code === currency)?.symbol}
                      </span>
                      <input
                        type="number"
                        value={ticketPrices.regular}
                        onChange={(e) => setTicketPrices(prev => ({ ...prev, regular: e.target.value }))}
                        placeholder="45"
                        min="0"
                        step="0.01"
                      />
                    </div>
                  </div>

                  {/* VIP Ticket */}
                  <div className="admin-ticket-price-card">
                    <div className="admin-ticket-header">
                      <span className="admin-ticket-icon">⭐</span>
                      <h4>VIP Ticket</h4>
                    </div>
                    <div className="admin-price-input-wrapper">
                      <span className="admin-currency-symbol">
                        {currencies.find(c => c.code === currency)?.symbol}
                      </span>
                      <input
                        type="number"
                        value={ticketPrices.vip}
                        onChange={(e) => setTicketPrices(prev => ({ ...prev, vip: e.target.value }))}
                        placeholder="99"
                        min="0"
                        step="0.01"
                      />
                    </div>
                  </div>

                  {/* Premium Ticket */}
                  <div className="admin-ticket-price-card">
                    <div className="admin-ticket-header">
                      <span className="admin-ticket-icon">💎</span>
                      <h4>Premium Ticket</h4>
                    </div>
                    <div className="admin-price-input-wrapper">
                      <span className="admin-currency-symbol">
                        {currencies.find(c => c.code === currency)?.symbol}
                      </span>
                      <input
                        type="number"
                        value={ticketPrices.premium}
                        onChange={(e) => setTicketPrices(prev => ({ ...prev, premium: e.target.value }))}
                        placeholder="149"
                        min="0"
                        step="0.01"
                      />
                    </div>
                  </div>
                </div>

                {/* Ticket Price Preview */}
                {(ticketPrices.regular || ticketPrices.vip || ticketPrices.premium) && (
                  <div className="admin-ticket-preview">
                    <p className="admin-preview-label">Ticket Prices:</p>
                    <div className="admin-preview-list">
                      {ticketPrices.regular && (
                        <span className="admin-preview-item">
                          Regular: {currencies.find(c => c.code === currency)?.symbol}{ticketPrices.regular}
                        </span>
                      )}
                      {ticketPrices.vip && (
                        <span className="admin-preview-item">
                          VIP: {currencies.find(c => c.code === currency)?.symbol}{ticketPrices.vip}
                        </span>
                      )}
                      {ticketPrices.premium && (
                        <span className="admin-preview-item">
                          Premium: {currencies.find(c => c.code === currency)?.symbol}{ticketPrices.premium}
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Display Price Preview */}
                {formData.price && (
                  <div className="admin-price-display-preview">
                    <p className="admin-preview-label">Event Display Price:</p>
                    <div className="admin-display-price-badge">
                      {formData.price}
                    </div>
                  </div>
                )}
              </div>

              <div className="admin-form-group">
                <label>Attendees</label>
                <input
                  type="number"
                  name="attendees"
                  value={formData.attendees}
                  onChange={handleInputChange}
                  min="0"
                />
              </div>

              <div className="admin-form-group">
                <label className="admin-checkbox-label">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleInputChange}
                  />
                  <span>Featured Event</span>
                </label>
              </div>

              <div className="admin-modal-footer">
                <button type="button" className="admin-btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="admin-btn-primary">
                  {editingEvent ? 'Update Event' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Attendees Modal */}
      {showAttendeesModal && (
        <div className="admin-modal-overlay" onClick={closeAttendeesModal}>
          <div className="admin-modal admin-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Event Attendees: {selectedEvent?.title}</h2>
              <button className="admin-modal-close" onClick={closeAttendeesModal}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <div className="admin-modal-body">
              {attendeesLoading ? (
                <div className="admin-loading">
                  <p>Loading attendees...</p>
                </div>
              ) : (
                <>
                  <div className="admin-attendees-summary">
                    <p>Total Attendees: {attendees.length}</p>
                  </div>
                  {attendees.length > 0 ? (
                    <div className="admin-attendees-list">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Username</th>
                            <th>Ticket Type</th>
                            <th>Quantity</th>
                            <th>Total Price</th>
                            <th>Payment Method</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendees.map((attendee, index) => (
                            <tr key={index}>
                              <td>{attendee.full_name}</td>
                              <td>{attendee.email}</td>
                              <td>{attendee.username}</td>
                              <td>{attendee.ticket_type}</td>
                              <td>{attendee.quantity}</td>
                              <td>${attendee.total_price}</td>
                              <td>{attendee.payment_method}</td>
                              <td>{new Date(attendee.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="admin-no-attendees">
                      <p>No attendees found for this event.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
      {/* Attendees Modal */}
      {showAttendeesModal && (
        <div className="admin-modal-overlay" onClick={closeAttendeesModal}>
          <div className="admin-modal admin-modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>Event Attendees: {selectedEvent?.title}</h2>
              <button className="admin-modal-close" onClick={closeAttendeesModal}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <div className="admin-modal-body">
              {attendeesLoading ? (
                <div className="admin-loading">
                  <p>Loading attendees...</p>
                </div>
              ) : (
                <>
                  <div className="admin-attendees-summary">
                    <p>Total Attendees: {attendees.length}</p>
                  </div>
                  {attendees.length > 0 ? (
                    <div className="admin-attendees-list">
                      <table className="admin-table">
                        <thead>
                          <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Username</th>
                            <th>Ticket Type</th>
                            <th>Quantity</th>
                            <th>Total Price</th>
                            <th>Payment Method</th>
                            <th>Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {attendees.map((attendee, index) => (
                            <tr key={index}>
                              <td>{attendee.full_name}</td>
                              <td>{attendee.email}</td>
                              <td>{attendee.username}</td>
                              <td>{attendee.ticket_type}</td>
                              <td>{attendee.quantity}</td>
                              <td>${attendee.total_price}</td>
                              <td>{attendee.payment_method}</td>
                              <td>{new Date(attendee.created_at).toLocaleDateString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="admin-no-attendees">
                      <p>No attendees found for this event.</p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminEvents;
