import React, { useState, useEffect } from 'react';
import './OrganizerDashboard.css';
import api from '../services/api';

const OrganizerBlogs = () => {
  const [user, setUser] = useState(null);
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBlog, setEditingBlog] = useState(null);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [showViewModal, setShowViewModal] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    category: 'general',
    image: '',
    published: false,
    featured: false
  });

  const categories = [
    { id: 'general', name: 'General' },
    { id: 'tips', name: 'Event Tips' },
    { id: 'guides', name: 'Guides' },
    { id: 'news', name: 'News' },
    { id: 'reviews', name: 'Reviews' },
    { id: 'trends', name: 'Trends' }
  ];

  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    const currentUser = api.auth.getCurrentUser();

    if (!isAuthenticated || !currentUser) {
      window.location.hash = 'login';
      return;
    }

    if (currentUser.role !== 'organizer') {
      alert('Access denied. Organizers only.');
      window.location.hash = 'organizer/register';
      return;
    }

    setUser(currentUser);
    fetchBlogs();
  }, []);

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const response = await api.blogs.getMyBlogs();
      setBlogs(response.blogs || []);
    } catch (error) {
      console.error('Failed to fetch blogs:', error);
      alert(error.message || 'Gagal mengambil data blog.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const openCreateModal = () => {
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      category: 'general',
      image: '',
      published: false,
      featured: false
    });
    setEditingBlog(null);
    setShowCreateModal(true);
  };

  const closeCreateModal = () => {
    setShowCreateModal(false);
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      category: 'general',
      image: '',
      published: false,
      featured: false
    });
  };

  const openEditModal = (blog) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title || '',
      content: blog.content || '',
      excerpt: blog.excerpt || '',
      category: blog.category || 'general',
      image: blog.image || '',
      published: blog.published || false,
      featured: blog.featured || false
    });
    setShowEditModal(true);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setEditingBlog(null);
    setFormData({
      title: '',
      content: '',
      excerpt: '',
      category: 'general',
      image: '',
      published: false,
      featured: false
    });
  };

  const openViewModal = (blog) => {
    setSelectedBlog(blog);
    setShowViewModal(true);
  };

  const closeViewModal = () => {
    setShowViewModal(false);
    setSelectedBlog(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (editingBlog) {
        // Update existing blog
        await api.blogs.update(editingBlog.id, formData);
        alert('Blog berhasil diperbarui.');
      } else {
        // Create new blog
        await api.blogs.create(formData);
        alert('Blog berhasil dibuat.');
      }
      
      closeCreateModal();
      closeEditModal();
      fetchBlogs();
    } catch (error) {
      console.error('Failed to save blog:', error);
      alert(error.message || 'Gagal menyimpan blog.');
    }
  };

  const handleDeleteBlog = async (blog) => {
    if (!window.confirm(`Hapus blog "${blog.title}"?`)) {
      return;
    }

    try {
      await api.blogs.delete(blog.id);
      alert('Blog berhasil dihapus.');
      fetchBlogs();
    } catch (error) {
      console.error('Failed to delete blog:', error);
      alert(error.message || 'Gagal menghapus blog.');
    }
  };

  const filteredBlogs = blogs.filter(blog => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      (blog.title && blog.title.toLowerCase().includes(term)) ||
      (blog.excerpt && blog.excerpt.toLowerCase().includes(term)) ||
      (blog.category && blog.category.toLowerCase().includes(term))
    );
  });

  if (!user) {
    return null;
  }

  return (
    <div className="organizer-dashboard">
      {/* Sidebar */}
      <aside className="organizer-sidebar">
        <div className="organizer-sidebar-header">
          <div className="organizer-sidebar-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <span>EVENTNIN</span>
          </div>
          <p className="organizer-sidebar-subtitle">Organizer Panel</p>
        </div>

        <nav className="organizer-nav">
          <a href="#organizer/dashboard" className="organizer-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
              <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Dashboard
          </a>
          <a href="#organizer/events" className="organizer-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
              <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2"/>
              <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Events
          </a>
          <a href="#organizer/blogs" className="organizer-nav-item active">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" strokeWidth="2"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Blogs
          </a>
          <a href="#organizer/profile" className="organizer-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
              <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
            </svg>
            Profile
          </a>
        </nav>

        <div className="organizer-sidebar-footer">
          <button className="organizer-logout-btn" onClick={async () => {
            try {
              await api.auth.logout();
              alert('Logout berhasil!');
              window.location.hash = '';
            } catch (error) {
              console.error('Logout error:', error);
            }
          }}>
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
      <div className="organizer-main">
        {/* Header */}
        <header className="organizer-header">
          <div>
            <h1>My Blogs</h1>
            <p>Manage your blog posts</p>
          </div>
          <div className="organizer-user-info">
            <div className="organizer-user-avatar">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div>
              <p className="organizer-user-name">{user.username}</p>
              <p className="organizer-user-role">Event Organizer</p>
            </div>
          </div>
        </header>

        {/* Stats */}
        <div className="organizer-stats-grid">
          <div className="organizer-stat-card">
            <div className="organizer-stat-icon" style={{background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke="currentColor" strokeWidth="2"/>
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div className="organizer-stat-content">
              <p className="organizer-stat-label">Total Blogs</p>
              <p className="organizer-stat-value">{blogs.length}</p>
            </div>
          </div>
          
          <div className="organizer-stat-card">
            <div className="organizer-stat-icon" style={{background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)'}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/>
                <path d="M8 12l2 2 4-4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div className="organizer-stat-content">
              <p className="organizer-stat-label">Published</p>
              <p className="organizer-stat-value">{blogs.filter(b => b.published).length}</p>
            </div>
          </div>
          
          <div className="organizer-stat-card">
            <div className="organizer-stat-icon" style={{background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)'}}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
            <div className="organizer-stat-content">
              <p className="organizer-stat-label">Featured</p>
              <p className="organizer-stat-value">{blogs.filter(b => b.featured).length}</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="organizer-content-section">
          <div className="organizer-table-header">
            <h2>My Blogs</h2>
            <div className="organizer-table-controls">
              <div className="organizer-search-box">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2"/>
                  <path d="M21 21L16.65 16.65" stroke="currentColor" strokeWidth="2"/>
                </svg>
                <input
                  type="text"
                  placeholder="Search blogs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="organizer-search-input"
                />
              </div>
              <button className="organizer-btn-primary" onClick={openCreateModal}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2"/>
                  <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2"/>
                </svg>
                Add New Blog
              </button>
            </div>
          </div>

          {loading ? (
            <div className="organizer-loading">Loading blogs...</div>
          ) : (
            <div className="organizer-table-container">
              <table className="organizer-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Featured</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBlogs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="organizer-table-empty">
                        No blogs found
                      </td>
                    </tr>
                  ) : (
                    filteredBlogs.map((blog) => (
                      <tr key={blog.id}>
                        <td>
                          <div className="organizer-table-title">
                            {blog.title}
                          </div>
                          <div className="organizer-table-subtitle">
                            {blog.excerpt?.substring(0, 60)}...
                          </div>
                        </td>
                        <td>
                          <span className="organizer-badge organizer-badge-info">
                            {categories.find(c => c.id === blog.category)?.name || blog.category}
                          </span>
                        </td>
                        <td>
                          {blog.published ? (
                            <span className="organizer-badge organizer-badge-success">Published</span>
                          ) : (
                            <span className="organizer-badge organizer-badge-warning">Draft</span>
                          )}
                        </td>
                        <td>
                          {blog.featured ? (
                            <span className="organizer-badge organizer-badge-primary">Featured</span>
                          ) : (
                            <span className="organizer-badge organizer-badge-secondary">Normal</span>
                          )}
                        </td>
                        <td>
                          <div className="organizer-table-actions">
                            <button 
                              className="organizer-btn-secondary"
                              onClick={() => openViewModal(blog)}
                            >
                              View
                            </button>
                            <button 
                              className="organizer-btn-primary"
                              onClick={() => openEditModal(blog)}
                            >
                              Edit
                            </button>
                            <button 
                              className="organizer-btn-danger"
                              onClick={() => handleDeleteBlog(blog)}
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
      </div>

      {/* Create/Edit Blog Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="organizer-modal-overlay">
          <div className="organizer-modal">
            <div className="organizer-modal-header">
              <h2>{editingBlog ? 'Edit Blog' : 'Create New Blog'}</h2>
              <button 
                className="organizer-modal-close" 
                onClick={editingBlog ? closeEditModal : closeCreateModal}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSubmit} className="organizer-modal-form">
              <div className="organizer-form-row">
                <div className="organizer-form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                
                <div className="organizer-form-group">
                  <label>Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                  >
                    {categories.map(category => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div className="organizer-form-group">
                <label>Excerpt</label>
                <textarea
                  name="excerpt"
                  value={formData.excerpt}
                  onChange={handleInputChange}
                  rows="3"
                  placeholder="Brief summary of the blog post..."
                />
              </div>
              
              <div className="organizer-form-group">
                <label>Content *</label>
                <textarea
                  name="content"
                  value={formData.content}
                  onChange={handleInputChange}
                  rows="8"
                  placeholder="Full content of the blog post..."
                  required
                />
              </div>
              
              <div className="organizer-form-group">
                <label>Image URL</label>
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              
              <div className="organizer-form-row">
                <div className="organizer-form-group">
                  <label className="organizer-checkbox-label">
                    <input
                      type="checkbox"
                      name="published"
                      checked={formData.published}
                      onChange={handleInputChange}
                    />
                    <span>Published</span>
                  </label>
                </div>
                
                <div className="organizer-form-group">
                  <label className="organizer-checkbox-label">
                    <input
                      type="checkbox"
                      name="featured"
                      checked={formData.featured}
                      onChange={handleInputChange}
                    />
                    <span>Featured</span>
                  </label>
                </div>
              </div>
              
              <div className="organizer-modal-footer">
                <button 
                  type="button" 
                  className="organizer-btn-secondary"
                  onClick={editingBlog ? closeEditModal : closeCreateModal}
                >
                  Cancel
                </button>
                <button type="submit" className="organizer-btn-primary">
                  {editingBlog ? 'Update Blog' : 'Create Blog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Blog Modal */}
      {showViewModal && selectedBlog && (
        <div className="organizer-modal-overlay">
          <div className="organizer-modal">
            <div className="organizer-modal-header">
              <h2>View Blog</h2>
              <button className="organizer-modal-close" onClick={closeViewModal}>
                ×
              </button>
            </div>
            <div className="organizer-modal-body">
              <div className="organizer-blog-view">
                <h3>{selectedBlog.title}</h3>
                <div className="organizer-blog-meta">
                  <span>Category: {categories.find(c => c.id === selectedBlog.category)?.name || selectedBlog.category}</span>
                  <span>
                    Status: {selectedBlog.published ? 
                      <span className="organizer-badge organizer-badge-success">Published</span> : 
                      <span className="organizer-badge organizer-badge-warning">Draft</span>
                    }
                  </span>
                  {selectedBlog.featured && (
                    <span className="organizer-badge organizer-badge-primary">Featured</span>
                  )}
                </div>
                
                {selectedBlog.image && (
                  <div className="organizer-blog-image">
                    <img src={selectedBlog.image} alt={selectedBlog.title} />
                  </div>
                )}
                
                {selectedBlog.excerpt && (
                  <div className="organizer-blog-excerpt">
                    <h4>Excerpt</h4>
                    <p>{selectedBlog.excerpt}</p>
                  </div>
                )}
                
                <div className="organizer-blog-content">
                  <h4>Content</h4>
                  <div dangerouslySetInnerHTML={{ __html: selectedBlog.content.replace(/\n/g, '<br />') }} />
                </div>
              </div>
            </div>
            <div className="organizer-modal-footer">
              <button className="organizer-btn-secondary" onClick={closeViewModal}>
                Close
              </button>
              <button className="organizer-btn-primary" onClick={() => {
                closeViewModal();
                openEditModal(selectedBlog);
              }}>
                Edit Blog
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizerBlogs;