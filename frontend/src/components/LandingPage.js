import React, { useState, useEffect, useRef } from 'react';
import './LandingPage.css';
import api from '../services/api';

const LandingPage = () => {
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [scrollY, setScrollY] = useState(0);
  const heroRef = useRef(null);

  useEffect(() => {
    // Check if user is logged in
    const currentUser = api.auth.getCurrentUser();
    setUser(currentUser);

    // Scroll animation handler
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  const handleBookNow = () => {
    if (!user) {
      alert('Anda harus login terlebih dahulu untuk membeli ticket!');
      window.location.hash = 'login';
      return;
    }
    window.location.hash = 'events';
  };

  return (
    <div className="landing-page">
      {/* Animated Background */}
      <div className="animated-bg">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      {/* Floating Particles */}
      <div className="particles">
        {[...Array(20)].map((_, i) => (
          <div key={i} className="particle" style={{
            left: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            animationDuration: `${10 + Math.random() * 10}s`
          }}></div>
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
            <span className="logo-text">EVENTNIN</span>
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
                <a href="#login" className="btn-login"><span>Login</span></a>
                <a href="#signin" className="btn-signin"><span>Sign In</span></a>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero" ref={heroRef}>
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <p className="hero-subtitle animate-fade-in">MAKE YOUR BOOKING EASIER</p>
              <h1 className="hero-title animate-slide-up">
                Book your<br />
                <span className="gradient-text">Tickets</span> for Event!
              </h1>
              <p className="hero-description animate-fade-in-delay">
                Discover amazing events happening around you.<br />
                From concerts to conferences, find your perfect experience<br />
                and book tickets in just a few clicks.
              </p>
              <div className="hero-stats animate-fade-in-delay-2">
                <div className="stat-item">
                  <span className="stat-number">500+</span>
                  <span className="stat-label">Events</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">50K+</span>
                  <span className="stat-label">Users</span>
                </div>
                <div className="stat-item">
                  <span className="stat-number">98%</span>
                  <span className="stat-label">Satisfaction</span>
                </div>
              </div>
              <button className="btn-primary btn-pulse" onClick={handleBookNow}>
                <span>{user ? 'Book Now' : 'Login to Book'}</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <div className="hero-images animate-slide-in-right">
              <div className="event-card floating-card" style={{ animationDelay: '0s' }}>
                <div className="card-glow"></div>
                <img src="https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=200&h=300&fit=crop" alt="Event 1" />
                <div className="card-overlay">
                  <span className="card-badge">Hot</span>
                </div>
              </div>
              <div className="event-card floating-card" style={{ animationDelay: '0.2s' }}>
                <div className="card-glow"></div>
                <img src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&h=300&fit=crop" alt="Event 2" />
                <div className="card-overlay">
                  <span className="card-badge">New</span>
                </div>
              </div>
              <div className="event-card floating-card" style={{ animationDelay: '0.4s' }}>
                <div className="card-glow"></div>
                <img src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=200&h=300&fit=crop" alt="Event 3" />
                <div className="card-overlay">
                  <span className="card-badge">Trending</span>
                </div>
              </div>
              <div className="event-card floating-card" style={{ animationDelay: '0.6s' }}>
                <div className="card-glow"></div>
                <img src="https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=200&h=300&fit=crop" alt="Event 4" />
                <div className="card-overlay">
                  <span className="card-badge">Popular</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="featured-events">
        <div className="container">
          <h2 className="section-title">Featured Events</h2>
          <p className="section-subtitle">Highlight the most popular and upcoming events</p>
          
          <div className="events-grid">
            <div className="event-item">
              <div className="event-image">
                <img src="https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=400&h=250&fit=crop" alt="Digital Intakes Pavilion" />
              </div>
              <div className="event-info">
                <h3>Digital Intakes Pavilion</h3>
                <p className="event-date">Lorem ipsum dolor sit amet</p>
                <button className="btn-book" onClick={handleBookNow}>
                  {user ? 'Book Now' : 'Login to Book'}
                </button>
              </div>
            </div>

            <div className="event-item">
              <div className="event-image">
                <img src="https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=400&h=250&fit=crop" alt="Mist Jedag Jedug 2023" />
              </div>
              <div className="event-info">
                <h3>Mist Jedag Jedug 2023</h3>
                <p className="event-date">Lorem ipsum dolor sit amet</p>
                <button className="btn-book" onClick={handleBookNow}>
                  {user ? 'Book Now' : 'Login to Book'}
                </button>
              </div>
            </div>

            <div className="event-item">
              <div className="event-image">
                <img src="https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=400&h=250&fit=crop" alt="Digital Godzilla Pavilion" />
              </div>
              <div className="event-info">
                <h3>Digital Godzilla Pavilion</h3>
                <p className="event-date">Lorem ipsum dolor sit amet</p>
                <button className="btn-book" onClick={handleBookNow}>
                  {user ? 'Book Now' : 'Login to Book'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Categories */}
      <section className="trending-categories">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Trending categories</h2>
            <p className="section-subtitle">Discover events by your favorite categories</p>
          </div>
          
          <div className="categories-grid">
            <div className="category-card" data-category="fashion">
              <div className="category-image-wrapper">
                <img src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=300&fit=crop" alt="Fashion" />
                <div className="category-gradient-overlay"></div>
                <div className="category-shine"></div>
              </div>
              <div className="category-content">
                <div className="category-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M20 7h-4M4 7h4M12 7V3M8 21h8M12 21v-4M12 3v4M8 7l4 4 4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3>Fashion</h3>
                <p className="category-count">120+ Events</p>
                <button className="btn-explore">
                  <span>Explore</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>

            <div className="category-card" data-category="music">
              <div className="category-image-wrapper">
                <img src="https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=400&h=300&fit=crop" alt="Music" />
                <div className="category-gradient-overlay"></div>
                <div className="category-shine"></div>
              </div>
              <div className="category-content">
                <div className="category-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 18V5l12-2v13M9 18c0 1.66-1.34 3-3 3s-3-1.34-3-3 1.34-3 3-3 3 1.34 3 3zM21 16c0 1.66-1.34 3-3 3s-3-1.34-3-3 1.34-3 3-3 3 1.34 3 3z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <h3>Music</h3>
                <p className="category-count">250+ Events</p>
                <button className="btn-explore">
                  <span>Explore</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>

            <div className="category-card" data-category="gaming">
              <div className="category-image-wrapper">
                <img src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=400&h=300&fit=crop" alt="Gaming" />
                <div className="category-gradient-overlay"></div>
                <div className="category-shine"></div>
              </div>
              <div className="category-content">
                <div className="category-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                    <path d="M6 7V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" stroke="currentColor" strokeWidth="2"/>
                    <line x1="12" y1="11" x2="12" y2="17" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    <line x1="8" y1="14" x2="16" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <h3>Gaming</h3>
                <p className="category-count">180+ Events</p>
                <button className="btn-explore">
                  <span>Explore</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>

            <div className="category-card" data-category="sports">
              <div className="category-image-wrapper">
                <img src="https://images.unsplash.com/photo-1517457373958-b7bdd4587205?w=400&h=300&fit=crop" alt="Sports" />
                <div className="category-gradient-overlay"></div>
                <div className="category-shine"></div>
              </div>
              <div className="category-content">
                <div className="category-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                    <path d="M12 6v6l4 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <h3>Sports</h3>
                <p className="category-count">95+ Events</p>
                <button className="btn-explore">
                  <span>Explore</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>

            <div className="category-card" data-category="education">
              <div className="category-image-wrapper">
                <img src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop" alt="Education" />
                <div className="category-gradient-overlay"></div>
                <div className="category-shine"></div>
              </div>
              <div className="category-content">
                <div className="category-icon">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <line x1="9" y1="7" x2="15" y2="7" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    <line x1="9" y1="11" x2="15" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                  </svg>
                </div>
                <h3>Education</h3>
                <p className="category-count">140+ Events</p>
                <button className="btn-explore">
                  <span>Explore</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">How it works</h2>
            <p className="section-subtitle">Get started in just a few simple steps</p>
          </div>
          
          <div className="steps-container">
            <div className="steps-grid">
              <div className="step-card" data-step="1">
                <div className="step-icon-wrapper">
                  <div className="step-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                      <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                      <line x1="3" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="2"/>
                    </svg>
                  </div>
                  <div className="step-number-badge">01</div>
                </div>
                <div className="step-content">
                  <h3>Browse Events</h3>
                  <p>Explore our extensive collection of over 500 events. From concerts to conferences, find the perfect experience that matches your interests.</p>
                </div>
                <div className="step-arrow">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>

              <div className="step-card" data-step="2">
                <div className="step-icon-wrapper">
                  <div className="step-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 11l3 3L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="step-number-badge">02</div>
                </div>
                <div className="step-content">
                  <h3>Select & Book</h3>
                  <p>Choose your preferred ticket type and quantity. Our secure booking system makes it easy to reserve your spot in just a few clicks.</p>
                </div>
                <div className="step-arrow">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>

              <div className="step-card" data-step="3">
                <div className="step-icon-wrapper">
                  <div className="step-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" stroke="currentColor" strokeWidth="2"/>
                      <line x1="1" y1="10" x2="23" y2="10" stroke="currentColor" strokeWidth="2"/>
                      <path d="M7 16h.01M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                    </svg>
                  </div>
                  <div className="step-number-badge">03</div>
                </div>
                <div className="step-content">
                  <h3>Secure Payment</h3>
                  <p>Complete your purchase with our safe and encrypted payment gateway. We accept multiple payment methods for your convenience.</p>
                </div>
                <div className="step-arrow">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </div>

              <div className="step-card" data-step="4">
                <div className="step-icon-wrapper">
                  <div className="step-icon">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <div className="step-number-badge">04</div>
                </div>
                <div className="step-content">
                  <h3>Enjoy the Event</h3>
                  <p>Receive your confirmation and tickets instantly. Show up at the event and enjoy an unforgettable experience with us!</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Unique Experience */}
      <section className="unique-experience">
        <div className="container">
          <div className="experience-content">
            <div className="experience-text animate-slide-in-left">
              <div className="experience-badge">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Premium Experience</span>
              </div>
              <h2>
                Live <span className="gradient-text">unique</span> experience
              </h2>
              <p>Immerse yourself in unforgettable moments. From electrifying concerts to inspiring conferences, every event is crafted to deliver extraordinary experiences that create lasting memories.</p>
              <div className="experience-features">
                <div className="feature-item">
                  <div className="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span>Verified Events</span>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span>Community Driven</span>
                </div>
                <div className="feature-item">
                  <div className="feature-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span>Secure & Safe</span>
                </div>
              </div>
            </div>
            <div className="experience-images animate-slide-in-right">
              <div className="exp-image-grid">
                <div className="exp-image-wrapper">
                  <div className="image-overlay"></div>
                  <img src="https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=400&h=300&fit=crop" alt="Experience 1" />
                  <div className="image-badge">Concert</div>
                </div>
                <div className="exp-image-wrapper">
                  <div className="image-overlay"></div>
                  <img src="https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=300&fit=crop" alt="Experience 2" />
                  <div className="image-badge">Festival</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Private Perks */}
      <section className="private-perks">
        <div className="container">
          <div className="perks-content">
            <div className="perks-images animate-slide-in-left">
              <div className="perks-image-wrapper">
                <div className="image-overlay"></div>
                <img src="https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&h=400&fit=crop" alt="Private Perks" />
                <div className="image-badge">VIP Access</div>
                <div className="perks-glow"></div>
              </div>
            </div>
            <div className="perks-text animate-slide-in-right">
              <div className="perks-badge">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span>Exclusive Benefits</span>
              </div>
              <h2>
                Get access to <span className="gradient-text">private perks</span>
              </h2>
              <p>Unlock exclusive benefits and special privileges. Enjoy early access to tickets, VIP experiences, member-only discounts, and priority support for all your favorite events.</p>
              <div className="perks-list">
                <div className="perk-item">
                  <div className="perk-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span>Early bird ticket access</span>
                </div>
                <div className="perk-item">
                  <div className="perk-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span>VIP seating & experiences</span>
                </div>
                <div className="perk-item">
                  <div className="perk-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span>Exclusive member discounts</span>
                </div>
                <div className="perk-item">
                  <div className="perk-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      <polyline points="22 4 12 14.01 9 11.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <span>Priority customer support</span>
                </div>
              </div>
              <button className="btn-primary" onClick={handleBookNow}>
                <span>Join Now</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M5 12h14M12 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Trusted Organizations */}
      <section className="trusted-orgs">
        <div className="container">
          <h2 className="section-title">Trusted by over 150 organizations</h2>
          <p className="section-subtitle">We are the #1 fan marketplace</p>
          
          <div className="orgs-logos">
            <div className="org-logo">ISABEL MARANT</div>
            <div className="org-logo">PRADA</div>
            <div className="org-logo">GUCCI</div>
            <div className="org-logo">L'ORÉAL PARIS</div>
          </div>
        </div>
      </section>

      {/* Join Contest */}
      <section className="join-contest">
        <div className="container">
          <div className="contest-content">
            <div className="contest-avatars">
              <img src="https://i.pravatar.cc/60?img=1" alt="User 1" />
              <img src="https://i.pravatar.cc/60?img=2" alt="User 2" />
              <img src="https://i.pravatar.cc/60?img=3" alt="User 3" />
              <img src="https://i.pravatar.cc/60?img=4" alt="User 4" />
            </div>
            <div className="contest-text">
              <h2>Join our Events and Participate in the next Lorem contest.</h2>
              <button className="btn-primary">Join Now</button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-col">
              <h4>EVENTNIN</h4>
              <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
              <div className="social-links">
                <a href="#facebook">Facebook</a>
                <a href="#twitter">Twitter</a>
                <a href="#instagram">Instagram</a>
              </div>
            </div>
            
            <div className="footer-col">
              <h4>Plan Events</h4>
              <ul>
                <li><a href="#create">Create and Set Up</a></li>
                <li><a href="#sell">Sell Tickets</a></li>
                <li><a href="#online">Online Events</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <h4>EVENTNIN</h4>
              <ul>
                <li><a href="#about">About Us</a></li>
                <li><a href="#press">Press</a></li>
                <li><a href="#contact">Contact</a></li>
                <li><a href="#help">Help Center</a></li>
              </ul>
            </div>
            
            <div className="footer-col">
              <h4>Stay In The Loop</h4>
              <p>Join our mailing list to stay in the loop with our newest for Event and concert</p>
              <div className="newsletter">
                <input type="email" placeholder="Enter your email" />
                <button>Subscribe</button>
              </div>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>© 2023 Eventify. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
