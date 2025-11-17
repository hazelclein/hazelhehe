import React, { useState, useEffect } from 'react';
import './AdminDashboard.css';
import './AdminUsers.css';
import './AdminEvents.css';
import api from '../services/api';

const AdminOrganizers = () => {
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [organizers, setOrganizers] = useState([]);
  const [events, setEvents] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOrganizer, setSelectedOrganizer] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showOrganizerDetail, setShowOrganizerDetail] = useState(false);
  const [showEventDetail, setShowEventDetail] = useState(false);
  const [showBanModal, setShowBanModal] = useState(false);
  const [organizerToBan, setOrganizerToBan] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  
  // State for organizer profile modal
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [organizerProfile, setOrganizerProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);
  
  const [categories, setCategories] = useState([]);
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
  const [currency, setCurrency] = useState('USD');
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
    const isAuthenticated = api.auth.isAuthenticated();
    const storedUser = api.auth.getCurrentUser();

    if (!isAuthenticated || !storedUser || storedUser.role !== 'admin') {
      window.location.hash = 'admin/login';
      return;
    }

    setCurrentAdmin(storedUser);
    fetchOrganizers();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const cats = await api.categories.getAll();
      setCategories(Array.isArray(cats) ? cats : []);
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
    }
  };

  const fetchOrganizers = async () => {
    try {
      setLoading(true);
      // For now, we'll simulate fetching organizers
      // In a real implementation, this would call an API endpoint
      const response = await api.users.getAll();
      const organizerList = response.users.filter(user => user.role === 'organizer');
      setOrganizers(organizerList);
    } catch (error) {
      console.error('Failed to fetch organizers:', error);
      alert(error.message || 'Gagal mengambil data organizer.');
    } finally {
      setLoading(false);
    }
  };

  const fetchOrganizerEvents = async (organizerId) => {
    try {
      setLoading(true);
      // Use the new API endpoint to fetch events by organizer
      const organizerEvents = await api.events.getByOrganizerId(organizerId);
      setEvents(organizerEvents);
      return organizerEvents;
    } catch (error) {
      console.error('Failed to fetch organizer events:', error);
      alert(error.message || 'Gagal mengambil data event organizer.');
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchEventParticipants = async (eventId) => {
    try {
      console.log('Fetching participants for event ID:', eventId);
      setLoading(true);
      const response = await api.bookings.getByEventId(eventId);
      console.log('API response for participants:', response);
      const participantsData = response.bookings || [];
      setParticipants(participantsData);
      console.log('Set participants data:', participantsData);
      return participantsData;
    } catch (error) {
      console.error('Failed to fetch event participants:', error);
      alert('Failed to fetch event participants: ' + (error.message || 'Unknown error'));
      return [];
    } finally {
      setLoading(false);
    }
  };

  const openOrganizerDetail = async (organizer) => {
    setSelectedOrganizer(organizer);
    await fetchOrganizerEvents(organizer.id);
    setShowOrganizerDetail(true);
  };

  const closeOrganizerDetail = () => {
    setShowOrganizerDetail(false);
    setSelectedOrganizer(null);
    setEvents([]);
  };

  const openEventDetail = async (event) => {
    console.log('Opening event detail for event:', event);
    setSelectedEvent(event);
    setShowEventDetail(true);
    await fetchEventParticipants(event.id);
  };

  const closeEventDetail = () => {
    setShowEventDetail(false);
    setSelectedEvent(null);
    setParticipants([]);
  };

  const openBanModal = (organizer) => {
    setOrganizerToBan(organizer);
    setShowBanModal(true);
  };

  const closeBanModal = () => {
    setShowBanModal(false);
    setOrganizerToBan(null);
  };

  const handleBanOrganizer = async () => {
    if (!organizerToBan) return;

    try {
      // First, delete all events created by this organizer
      await api.events.deleteByOrganizer(organizerToBan.id);
      
      // Ban organizer by updating their role to 'user' and marking them as previously an organizer
      await api.users.update(organizerToBan.id, { 
        role: 'user',
        was_organizer: true,
        banned_date: new Date().toISOString()
      });
      await fetchOrganizers();
      closeBanModal();
      alert('Organizer berhasil dibanned dan semua event mereka telah dihapus.');
    } catch (error) {
      console.error('Failed to ban organizer:', error);
      alert(error.message || 'Gagal membanned organizer.');
    }
  };

  const handleDeleteEvent = async (event) => {
    if (!window.confirm(`Hapus event ${event.title}?`)) {
      return;
    }

    try {
      await api.events.delete(event.id);
      // Refresh events list
      if (selectedOrganizer) {
        await fetchOrganizerEvents(selectedOrganizer.id);
      }
      alert('Event berhasil dihapus.');
    } catch (error) {
      console.error('Failed to delete event:', error);
      alert(error.message || 'Gagal menghapus event.');
    }
  };

  const fetchOrganizerProfile = async (organizerId) => {
    try {
      setProfileLoading(true);
      const profile = await api.organizer.getProfileById(organizerId);
      setOrganizerProfile(profile);
      setShowProfileModal(true);
    } catch (error) {
      console.error('Failed to fetch organizer profile:', error);
      alert(error.message || 'Gagal mengambil data profil organizer.');
    } finally {
      setProfileLoading(false);
    }
  };

  const closeProfileModal = () => {
    setShowProfileModal(false);
    setOrganizerProfile(null);
  };

  const openEditModal = (event) => {
    setEditingEvent(event);
    const category = event.category || (categories.length > 0 ? categories[0].slug : '');
    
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
    
    setFormData({
      title: event.title || '',
      description: event.description || '',
      category: category,
      date: event.date || '',
      time: event.time || '',
      location: event.location || '',
      image: event.image || '',
      price: event.price || '',
      featured: event.featured || false
    });
    
    setImagePreview(event.image);
    setImageFile(null);
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingEvent(null);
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
    setTicketPrices({
      regular: '',
      vip: '',
      premium: ''
    });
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

  const handleEditEvent = async (e) => {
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
      
      await api.events.update(editingEvent.id, eventData);
      
      // Refresh events list
      if (selectedOrganizer) {
        await fetchOrganizerEvents(selectedOrganizer.id);
      }
      
      closeEditModal();
      alert('Event berhasil diperbarui.');
    } catch (error) {
      console.error('Failed to update event:', error);
      alert(error.message || 'Gagal memperbarui event.');
    }
  };

  // Auto-update price when ticket prices change
  useEffect(() => {
    updatePriceFromTickets(currency);
  }, [ticketPrices.regular, ticketPrices.vip, ticketPrices.premium, currency]);

  const calculateEventRevenue = (event) => {
    // Calculate revenue based on ticket prices and attendees
    if (event.ticket_prices) {
      try {
        const ticketPrices = typeof event.ticket_prices === 'string' 
          ? JSON.parse(event.ticket_prices) 
          : event.ticket_prices;
        
        let total = 0;
        for (const [type, price] of Object.entries(ticketPrices)) {
          total += parseFloat(price) || 0;
        }
        return total * (event.attendees || 0);
      } catch (e) {
        console.error('Error parsing ticket prices:', e);
      }
    }
    
    // Fallback to simple price calculation
    return (event.price || 0) * (event.attendees || 0);
  };

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency
    }).format(amount);
  };

  const filteredOrganizers = organizers.filter(organizer => {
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
          <a href="#admin/organizers" className="admin-nav-item active">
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
            <h1>Organizer Monitoring</h1>
            <p>Monitor and manage event organizers</p>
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

        {!showOrganizerDetail ? (
          <div className="admin-content-section">
            <div className="admin-table-header">
              <h2>Organizer List</h2>
              <div className="admin-table-controls">
                <div className="admin-search-box">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                    <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2"/>
                  </svg>
                  <input
                    type="text"
                    placeholder="Search organizers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="admin-search-input"
                  />
                </div>
              </div>
            </div>

            {loading ? (
              <div className="admin-loading">Loading organizers...</div>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Events</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrganizers.length === 0 ? (
                      <tr>
                        <td colSpan="5" className="admin-table-empty">
                          No organizers found
                        </td>
                      </tr>
                    ) : (
                      filteredOrganizers.map((organizer) => (
                        <tr key={organizer.id}>
                          <td>{organizer.username}</td>
                          <td>{organizer.full_name}</td>
                          <td>{organizer.email}</td>
                          <td>
                            <button 
                              className="admin-btn-secondary"
                              onClick={() => openOrganizerDetail(organizer)}
                            >
                              View Events
                            </button>
                          </td>
                          <td>
                            <div className="admin-table-actions">
                              <button 
                                className="admin-btn-primary"
                                onClick={() => fetchOrganizerProfile(organizer.id)}
                              >
                                View Profile
                              </button>
                              <button 
                                className="admin-btn-danger"
                                onClick={() => openBanModal(organizer)}
                              >
                                Ban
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
        ) : !showEventDetail ? (
          <div className="admin-content-section">
            <div className="admin-table-header">
              <button 
                className="admin-btn-secondary"
                onClick={closeOrganizerDetail}
                style={{ marginBottom: '20px' }}
              >
                ← Back to Organizers
              </button>
              <h2>Events by {selectedOrganizer?.full_name}</h2>
              <p>Organization: {selectedOrganizer?.organization_name || 'N/A'}</p>
            </div>

            {loading ? (
              <div className="admin-loading">Loading events...</div>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Date</th>
                      <th>Location</th>
                      <th>Attendees</th>
                      <th>Revenue</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="admin-table-empty">
                          No events found for this organizer
                        </td>
                      </tr>
                    ) : (
                      events.map((event) => (
                        <tr key={event.id}>
                          <td>{event.title}</td>
                          <td>{new Date(event.date).toLocaleDateString()}</td>
                          <td>{event.location}</td>
                          <td>{event.attendees || 0}</td>
                          <td>{formatCurrency(calculateEventRevenue(event), event.currency || 'USD')}</td>
                          <td>
                            <div className="admin-table-actions">
                              <button 
                                className="admin-btn-secondary"
                                onClick={() => openEventDetail(event)}
                              >
                                View Participants
                              </button>
                              <button 
                                className="admin-btn-primary"
                                onClick={() => openEditModal(event)}
                              >
                                Edit
                              </button>
                              <button 
                                className="admin-btn-danger"
                                onClick={() => handleDeleteEvent(event)}
                              >
                                Delete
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
        ) : (
          <div className="admin-content-section">
            <div className="admin-table-header">
              <button 
                className="admin-btn-secondary"
                onClick={closeEventDetail}
                style={{ marginBottom: '20px' }}
              >
                ← Back to Event
              </button>
              <h2>Participants for {selectedEvent?.title}</h2>
            </div>

            {loading ? (
              <div className="admin-loading">Loading participants...</div>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Full Name</th>
                      <th>Email</th>
                      <th>Ticket Type</th>
                      <th>Quantity</th>
                      <th>Total Price</th>
                      <th>Payment Method</th>
                      <th>Date</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participants.length === 0 ? (
                      <tr>
                        <td colSpan="9" className="admin-table-empty">
                          No participants found
                        </td>
                      </tr>
                    ) : (
                      participants.map((participant) => (
                        <tr key={participant.id}>
                          <td>{participant.username}</td>
                          <td>{participant.full_name}</td>
                          <td>{participant.email}</td>
                          <td>{participant.ticket_type}</td>
                          <td>{participant.quantity}</td>
                          <td>${participant.total_price}</td>
                          <td>{participant.payment_method}</td>
                          <td>{new Date(participant.created_at).toLocaleDateString()}</td>
                          <td>
                            <div className="admin-table-actions">
                              <button className="admin-btn-primary">
                                View Profile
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
        )}
      </main>

      {/* Ban Organizer Modal */}
      {showBanModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h3>Ban Organizer</h3>
              <button className="admin-modal-close" onClick={closeBanModal}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <div className="admin-modal-body">
              <p>Are you sure you want to ban <strong>{organizerToBan?.full_name}</strong>?</p>
              <p>This will:</p>
              <ul>
                <li>Revoke their organizer privileges</li>
                <li>Prevent them from creating new events</li>
                <li>Not delete their existing events (they can be managed separately)</li>
              </ul>
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn-secondary" onClick={closeBanModal}>
                Cancel
              </button>
              <button className="admin-btn-danger" onClick={handleBanOrganizer}>
                Ban Organizer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      {showEditModal && (
        <div className="admin-modal-overlay" onClick={closeEditModal}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <div className="admin-modal-header">
              <h2>{editingEvent ? 'Edit Event' : 'Create New Event'}</h2>
              <button className="admin-modal-close" onClick={closeEditModal}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2"/>
                  <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
            </div>
            <form onSubmit={handleEditEvent} className="admin-modal-form">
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
                <button type="button" className="admin-btn-secondary" onClick={closeEditModal}>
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

      {/* Organizer Profile Modal */}
      {showProfileModal && (
        <div className="admin-modal-overlay">
          <div className="admin-modal">
            <div className="admin-modal-header">
              <h2>Organizer Profile</h2>
              <button className="admin-modal-close" onClick={closeProfileModal}>
                ×
              </button>
            </div>
            <div className="admin-modal-body">
              {profileLoading ? (
                <div className="admin-loading">Loading profile...</div>
              ) : organizerProfile ? (
                <div className="admin-profile-view">
                  <div className="admin-profile-section">
                    <h3>Organization Information</h3>
                    <div className="admin-profile-grid">
                      <div className="admin-profile-item">
                        <label>Organization Name</label>
                        <p>{organizerProfile.organization_name || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Organization Type</label>
                        <p>{organizerProfile.organization_type || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Phone</label>
                        <p>{organizerProfile.phone || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Address</label>
                        <p>{organizerProfile.address || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>City</label>
                        <p>{organizerProfile.city || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Country</label>
                        <p>{organizerProfile.country || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Website</label>
                        <p>{organizerProfile.website || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Description</label>
                        <p>{organizerProfile.description || '-'}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="admin-profile-section">
                    <h3>Contact Information</h3>
                    <div className="admin-profile-grid">
                      <div className="admin-profile-item">
                        <label>Contact Person</label>
                        <p>{organizerProfile.contact_person || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Contact Email</label>
                        <p>{organizerProfile.contact_email || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Contact Phone</label>
                        <p>{organizerProfile.contact_phone || '-'}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="admin-profile-section">
                    <h3>Verification</h3>
                    <div className="admin-profile-grid">
                      <div className="admin-profile-item">
                        <label>Tax ID</label>
                        <p>{organizerProfile.tax_id || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Business License</label>
                        <p>{organizerProfile.business_license || '-'}</p>
                      </div>
                      <div className="admin-profile-item">
                        <label>Verified Status</label>
                        <p>{organizerProfile.is_verified ? 'Verified' : 'Not Verified'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <p>Profile not found</p>
              )}
            </div>
            <div className="admin-modal-footer">
              <button className="admin-btn-secondary" onClick={closeProfileModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminOrganizers;