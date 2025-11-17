import React, { useState, useEffect } from 'react';
import './EventsPage.css';
import api from '../services/api';
import { getMinPriceInUSD, sortEventsByPrice } from '../utils/currencyConverter';
import { formatCurrency } from '../utils/currencyFormatter';

const EventsPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [priceFilter, setPriceFilter] = useState('all');
  const [showPriceFilter, setShowPriceFilter] = useState(false);
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [wishlistIds, setWishlistIds] = useState([]);
  
  // New states for price range and currency filtering
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedCurrency, setSelectedCurrency] = useState('all');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  // Available currencies
  const availableCurrencies = [
    { code: 'USD', symbol: '$' },
    { code: 'IDR', symbol: 'Rp' },
    { code: 'EUR', symbol: '€' },
    { code: 'GBP', symbol: '£' },
    { code: 'JPY', symbol: '¥' },
    { code: 'SGD', symbol: 'S$' },
    { code: 'MYR', symbol: 'RM' },
    { code: 'AUD', symbol: 'A$' },
    { code: 'CAD', symbol: 'C$' },
    { code: 'CNY', symbol: '¥' }
  ];

  useEffect(() => {
    const currentUser = api.auth.getCurrentUser();
    setUser(currentUser);
    fetchEvents();
    if (currentUser) {
      fetchWishlistIds();
    }
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await api.events.getAll();
      setEvents(response);
    } catch (error) {
      console.error('Error fetching events:', error);
      alert('Failed to load events');
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlistIds = async () => {
    try {
      if (!api.auth.isAuthenticated()) return;
      const response = await api.wishlist.getIds();
      const ids = response.eventIds || response.ids || [];
      setWishlistIds(ids);
    } catch (error) {
      console.error('Error fetching wishlist ids:', error);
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
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  const handleBookNow = (eventId, e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!user) {
      alert('Anda harus login terlebih dahulu untuk membeli ticket!');
      window.location.hash = 'login';
      return;
    }
    
    window.location.hash = `event-detail/${eventId}`;
  };

  const isWishlisted = (eventId) => wishlistIds.includes(eventId);

  const handleToggleWishlist = async (eventId, e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      alert('Anda harus login terlebih dahulu untuk menggunakan wishlist!');
      window.location.hash = 'login';
      return;
    }

    const currentlyInWishlist = isWishlisted(eventId);

    try {
      if (currentlyInWishlist) {
        await api.wishlist.remove(eventId);
        setWishlistIds((prev) => prev.filter((id) => id !== eventId));
      } else {
        await api.wishlist.add(eventId);
        setWishlistIds((prev) => [...prev, eventId]);
      }
    } catch (error) {
      console.error('Error updating wishlist:', error);
      alert('Gagal mengupdate wishlist');
    }
  };

  const [categories, setCategories] = useState([
    { id: 'all', name: 'All Events', slug: 'all' }
  ]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const cats = await api.categories.getAll();
        // Filter out backend 'all' category to prevent duplicate "All Events" tab
        const filteredCats = Array.isArray(cats)
          ? cats.filter(cat => cat.slug !== 'all')
          : [];

        setCategories([
          { id: 'all', name: 'All Events', slug: 'all' },
          ...filteredCats.map(cat => ({ id: cat.slug, name: cat.name, slug: cat.slug }))
        ]);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        // Fallback to default categories
        setCategories([
    { id: 'all', name: 'All Events' },
    { id: 'music', name: 'Music' },
    { id: 'sports', name: 'Sports' },
    { id: 'art', name: 'Art & Culture' },
    { id: 'technology', name: 'Technology' },
    { id: 'food', name: 'Food & Drink' },
    { id: 'conference', name: 'Conference' },
    { id: 'entertainment', name: 'Entertainment' },
        ]);
      }
    };
    fetchCategories();
  }, []);

  const filteredEvents = events.filter(event => {
    // Match by slug if available, otherwise by category name
    const matchesCategory = selectedCategory === 'all' || 
      event.category === selectedCategory || 
      event.category === categories.find(c => c.id === selectedCategory)?.slug;
    const matchesSearch = event.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Price filter - using USD conversion for accurate filtering
    let matchesPrice = true;
    if (priceFilter === 'paid') {
      matchesPrice = getMinPriceInUSD(event) > 0;
    }
    
    // Price range filter
    if (minPrice !== '' || maxPrice !== '') {
      const eventMinPriceUSD = getMinPriceInUSD(event);
      if (minPrice !== '' && eventMinPriceUSD < parseFloat(minPrice)) {
        matchesPrice = false;
      }
      if (maxPrice !== '' && eventMinPriceUSD > parseFloat(maxPrice)) {
        matchesPrice = false;
      }
    }
    
    // Currency filter
    let matchesCurrency = true;
    if (selectedCurrency !== 'all') {
      matchesCurrency = event.currency === selectedCurrency;
    }
    
    return matchesCategory && matchesSearch && matchesPrice && matchesCurrency;
  });

  // Sort events based on price filter with currency conversion
  let sortedEvents = [...filteredEvents];
  if (priceFilter === 'cheapest') {
    sortedEvents = sortEventsByPrice(filteredEvents, 'cheapest');
  } else if (priceFilter === 'expensive') {
    sortedEvents = sortEventsByPrice(filteredEvents, 'expensive');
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
            <span className="logo-text">EVENTNIN</span>
          </a>
          
          {/* Search Bar in Header */}
          <div className="header-search">
            <div className="search-icon">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search events, artists, venues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="header-search-input"
            />
          </div>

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

      {/* Filters Section - Combined */}
      <section className="filters-section">
        <div className="container">
          <div className="filters-wrapper">
            {/* Page Title & Count */}
            <div className="filters-header">
              <div className="filters-title-group">
                <h1 className="filters-title">
                  {selectedCategory === 'all' ? 'All Events' : categories.find(c => c.id === selectedCategory)?.name}
                </h1>
                <span className="filters-count">{filteredEvents.length} events</span>
              </div>
              
              {/* Price Filter Toggle */}
              <button
                className={`filter-toggle-btn ${showPriceFilter ? 'active' : ''}`}
                onClick={() => setShowPriceFilter(!showPriceFilter)}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="4" y1="21" x2="4" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="4" y1="10" x2="4" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="12" y1="21" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="12" y1="8" x2="12" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="20" y1="21" x2="20" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="20" y1="12" x2="20" y2="3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="1" y1="14" x2="7" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="9" y1="8" x2="15" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <line x1="17" y1="16" x2="23" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Price</span>
                <svg 
                  className={`toggle-icon ${showPriceFilter ? 'open' : ''}`}
                  width="14" 
                  height="14" 
                  viewBox="0 0 24 24" 
                  fill="none" 
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <polyline points="6 9 12 15 18 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>

            {/* Categories */}
            <div className="categories-tabs-wrapper">
              <div className="categories-tabs">
                {categories.map(category => (
                  <button
                    key={category.id}
                    className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    <span className="category-tab-text">{category.name}</span>
                    {selectedCategory === category.id && (
                      <span className="category-tab-indicator"></span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Filter Buttons */}
            {showPriceFilter && (
              <div className="price-filter-wrapper">
                <div className="price-filter-buttons">
                  <button
                    className={`price-filter-btn ${priceFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setPriceFilter('all')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                    <span>All</span>
                  </button>
                  <button
                    className={`price-filter-btn ${priceFilter === 'paid' ? 'active' : ''}`}
                    onClick={() => setPriceFilter('paid')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <line x1="12" y1="1" x2="12" y2="23" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Berbayar</span>
                  </button>
                  <button
                    className={`price-filter-btn ${priceFilter === 'cheapest' ? 'active' : ''}`}
                    onClick={() => setPriceFilter('cheapest')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="17 6 23 6 23 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Termurah</span>
                  </button>
                  <button
                    className={`price-filter-btn ${priceFilter === 'expensive' ? 'active' : ''}`}
                    onClick={() => setPriceFilter('expensive')}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <polyline points="23 18 13.5 8.5 8.5 13.5 1 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="17 18 23 18 23 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Termahal</span>
                  </button>
                  
                  {/* Advanced Filters Toggle */}
                  <button
                    className={`price-filter-btn ${showAdvancedFilters ? 'active' : ''}`}
                    onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    <span>Advanced</span>
                  </button>
                </div>

                {/* Advanced Filters - Price Range and Currency */}
                {showAdvancedFilters && (
                  <div className="advanced-filters">
                    <div className="price-range-filters">
                      <div className="price-input-group">
                        <label>Min Price (USD)</label>
                        <input
                          type="number"
                          placeholder="0"
                          value={minPrice}
                          onChange={(e) => setMinPrice(e.target.value)}
                          className="price-input"
                        />
                      </div>
                      <div className="price-input-group">
                        <label>Max Price (USD)</label>
                        <input
                          type="number"
                          placeholder="1000"
                          value={maxPrice}
                          onChange={(e) => setMaxPrice(e.target.value)}
                          className="price-input"
                        />
                      </div>
                    </div>
                    
                    <div className="currency-filter">
                      <label>Currency</label>
                      <select
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value)}
                        className="currency-select"
                      >
                        <option value="all">All Currencies</option>
                        {availableCurrencies.map(currency => (
                          <option key={currency.code} value={currency.code}>
                            {currency.code} - {currency.symbol}
                          </option>
                        ))}
                      </select>
                    </div>
                    
                    <div className="filter-actions">
                      <button 
                        className="filter-btn filter-btn-secondary"
                        onClick={() => {
                          setMinPrice('');
                          setMaxPrice('');
                          setSelectedCurrency('all');
                        }}
                      >
                        Reset
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="events-grid-section">
        <div className="container">
          {loading ? (
            <div className="loading-container">
              <p>Loading events...</p>
            </div>
          ) : sortedEvents.length === 0 ? (
            <div className="no-events-container">
              <p>No events found</p>
            </div>
          ) : (
            <div className="events-bento-grid">
              {sortedEvents.map((event, index) => (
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
                      {categories.find(c => c.id === event.category)?.name}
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
                      onClick={(e) => handleBookNow(event.id, e)}
                    >
                      {user ? (
                        <>Book Now - {event.price}</>
                      ) : (
                        <>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                            <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
                          </svg>
                          Login to Book
                        </>
                      )}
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
              <h4>EVENTNIN</h4>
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

export default EventsPage;
