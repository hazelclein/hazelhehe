import React, { useState, useEffect } from 'react';
import './BlogsPage.css';
import api from '../services/api';

const BlogsPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [user, setUser] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    const currentUser = api.auth.getCurrentUser();
    setUser(currentUser);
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

  const categories = [
    { id: 'all', name: 'All Articles' },
    { id: 'tips', name: 'Event Tips' },
    { id: 'guides', name: 'Guides' },
    { id: 'news', name: 'News' },
    { id: 'reviews', name: 'Reviews' },
    { id: 'trends', name: 'Trends' },
  ];

  const blogs = [
    {
      id: 1,
      title: 'Top 10 Music Festivals You Should Attend in 2024',
      excerpt: 'Discover the most exciting music festivals happening around the world this year. From electronic dance music to rock and indie...',
      category: 'guides',
      author: 'Sarah Johnson',
      date: 'Nov 5, 2024',
      readTime: '8 min read',
      image: 'https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?w=600&h=400&fit=crop',
      featured: true
    },
    {
      id: 2,
      title: 'How to Plan the Perfect Event: A Complete Guide',
      excerpt: 'Planning an event can be overwhelming. Follow our comprehensive guide to ensure your event is a success from start to finish...',
      category: 'tips',
      author: 'Michael Chen',
      date: 'Nov 3, 2024',
      readTime: '12 min read',
      image: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&h=400&fit=crop',
      featured: true
    },
    {
      id: 3,
      title: 'The Rise of Virtual Events in 2024',
      category: 'trends',
      excerpt: 'Virtual events have transformed the way we connect. Learn about the latest trends and technologies shaping the future...',
      author: 'Emma Davis',
      date: 'Nov 1, 2024',
      readTime: '6 min read',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=600&h=400&fit=crop',
      featured: false
    },
    {
      id: 4,
      title: 'Best Practices for Event Marketing',
      excerpt: 'Marketing your event effectively is crucial for success. Discover proven strategies to maximize attendance and engagement...',
      category: 'tips',
      author: 'David Wilson',
      date: 'Oct 28, 2024',
      readTime: '10 min read',
      image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=600&h=400&fit=crop',
      featured: false
    },
    {
      id: 5,
      title: 'Behind the Scenes: Organizing a Major Concert',
      excerpt: 'Ever wondered what goes into organizing a large-scale concert? Get an exclusive look at the planning process...',
      category: 'news',
      author: 'Lisa Anderson',
      date: 'Oct 25, 2024',
      readTime: '15 min read',
      image: 'https://images.unsplash.com/photo-1514525255-e6e10975bc19?w=600&h=400&fit=crop',
      featured: false
    },
    {
      id: 6,
      title: 'Event Technology Trends to Watch',
      excerpt: 'Technology is revolutionizing the events industry. Explore the latest innovations that are changing how we experience events...',
      category: 'trends',
      author: 'James Taylor',
      date: 'Oct 22, 2024',
      readTime: '7 min read',
      image: 'https://images.unsplash.com/photo-1551818255-e6e10975bc17?w=600&h=400&fit=crop',
      featured: false
    },
    {
      id: 7,
      title: 'Review: Summer Music Festival 2024',
      excerpt: 'We attended the biggest music festival of the year. Read our comprehensive review of the performances, atmosphere, and more...',
      category: 'reviews',
      author: 'Rachel Green',
      date: 'Oct 20, 2024',
      readTime: '9 min read',
      image: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=600&h=400&fit=crop',
      featured: false
    },
    {
      id: 8,
      title: 'Sustainable Events: Going Green in 2024',
      excerpt: 'Learn how event organizers are reducing their environmental impact and creating more sustainable experiences...',
      category: 'guides',
      author: 'Tom Martinez',
      date: 'Oct 18, 2024',
      readTime: '11 min read',
      image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=600&h=400&fit=crop',
      featured: false
    },
    {
      id: 9,
      title: 'Networking at Events: Tips for Success',
      excerpt: 'Make the most of your event attendance with these proven networking strategies and conversation starters...',
      category: 'tips',
      author: 'Sophie Brown',
      date: 'Oct 15, 2024',
      readTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=600&h=400&fit=crop',
      featured: false
    }
  ];

  const filteredBlogs = blogs.filter(blog => {
    const matchesCategory = selectedCategory === 'all' || blog.category === selectedCategory;
    const matchesSearch = blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         blog.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const featuredBlogs = blogs.filter(blog => blog.featured);

  return (
    <div className="blogs-page">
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
          <nav className="nav">
            <a href="#">Home</a>
            <a href="#events">Events</a>
            <a href="#blogs" className="active">Blogs</a>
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

      {/* Hero Section */}
      <section className="blogs-hero">
        <div className="container">
          <h1 className="blogs-hero-title">Event Insights & Stories</h1>
          <p className="blogs-hero-subtitle">Discover tips, guides, and the latest trends in the events industry</p>
          
          {/* Search Bar */}
          <div className="search-bar">
            <div className="search-input-wrapper">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M21 21l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <input
                type="text"
                placeholder="Search articles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Hero Featured Article */}
      {featuredBlogs.length > 0 && (
        <section className="hero-featured-section">
          <div className="container">
            <div className="hero-featured-card">
              <div className="hero-featured-image">
                <img src={featuredBlogs[0].image} alt={featuredBlogs[0].title} />
                <div className="hero-featured-overlay">
                  <div className="hero-featured-content">
                    <div className="blog-category">{categories.find(c => c.id === featuredBlogs[0].category)?.name}</div>
                    <h2 className="hero-featured-title">{featuredBlogs[0].title}</h2>
                    <p className="hero-featured-excerpt">{featuredBlogs[0].excerpt}</p>
                    <div className="blog-meta">
                      <div className="blog-author">
                        <div className="author-avatar">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                            <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </div>
                        <span>{featuredBlogs[0].author}</span>
                      </div>
                      <div className="meta-divider">•</div>
                      <div className="blog-date">{featuredBlogs[0].date}</div>
                      <div className="meta-divider">•</div>
                      <div className="blog-read-time">{featuredBlogs[0].readTime}</div>
                    </div>
                    <a href={`#blog/${featuredBlogs[0].id}`} className="btn-read-hero">
                      Read Full Story
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <polyline points="12 5 19 12 12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
              
              {/* Side Featured Cards */}
              {featuredBlogs.length > 1 && (
                <div className="side-featured-cards">
                  {featuredBlogs.slice(1).map(blog => (
                    <div key={blog.id} className="side-featured-card">
                      <div className="side-featured-image">
                        <img src={blog.image} alt={blog.title} />
                      </div>
                      <div className="side-featured-content">
                        <div className="blog-category-small">{categories.find(c => c.id === blog.category)?.name}</div>
                        <h3 className="side-featured-title">{blog.title}</h3>
                        <div className="blog-meta-small">
                          <span>{blog.author}</span>
                          <span>•</span>
                          <span>{blog.readTime}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="categories-section">
        <div className="container">
          <div className="categories-tabs">
            {categories.map(category => (
              <button
                key={category.id}
                className={`category-tab ${selectedCategory === category.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(category.id)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* All Articles */}
      <section className="articles-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">
              {selectedCategory === 'all' ? 'All Articles' : categories.find(c => c.id === selectedCategory)?.name}
            </h2>
            <p className="section-subtitle">{filteredBlogs.length} articles found</p>
          </div>

          <div className="articles-masonry">
            {filteredBlogs.map((blog, index) => (
              <a href={`#blog/${blog.id}`} key={blog.id} className={`article-card-modern ${index % 3 === 0 ? 'card-large' : ''}`}>
                <div className="article-modern-image">
                  <img src={blog.image} alt={blog.title} />
                  <div className="article-hover-overlay">
                    <div className="hover-icon">
                      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        <polyline points="12 5 19 12 12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                  </div>
                </div>
                <div className="article-modern-content">
                  <div className="article-top-meta">
                    <div className="blog-category">{categories.find(c => c.id === blog.category)?.name}</div>
                    <div className="blog-read-time">{blog.readTime}</div>
                  </div>
                  <h3 className="article-modern-title">{blog.title}</h3>
                  <p className="article-modern-excerpt">{blog.excerpt}</p>
                  <div className="article-bottom-meta">
                    <div className="author-info">
                      <div className="author-avatar-small">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                          <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <span>{blog.author}</span>
                    </div>
                    <div className="article-date">{blog.date}</div>
                  </div>
                </div>
              </a>
            ))}
          </div>

          {filteredBlogs.length === 0 && (
            <div className="no-articles">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="12" y1="8" x2="12" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <line x1="12" y1="16" x2="12.01" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <h3>No Articles Found</h3>
              <p>Try adjusting your search or filter to find what you're looking for.</p>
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

export default BlogsPage;
