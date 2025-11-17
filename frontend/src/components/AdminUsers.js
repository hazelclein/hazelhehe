import React, { useEffect, useMemo, useState } from 'react';
import './AdminDashboard.css';
import './AdminUsers.css';
import api from '../services/api';

const createInitialFormState = () => ({
  username: '',
  full_name: '',
  email: '',
  role: 'user',
  password: '',
  confirmPassword: ''
});

const AdminUsers = () => {
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [sortKey, setSortKey] = useState('created_at');
  const [sortDir, setSortDir] = useState('desc');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('edit');
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState(createInitialFormState());
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    const storedUser = api.auth.getCurrentUser();

    if (!isAuthenticated || !storedUser || storedUser.role !== 'admin') {
      window.location.hash = 'admin/login';
      return;
    }

    setCurrentAdmin(storedUser);
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.users.getAll();
      setUsers(Array.isArray(response.users) ? response.users : []);
    } catch (error) {
      console.error('Failed to fetch users:', error);
      alert(error.message || 'Gagal mengambil data user.');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setModalMode('create');
    setEditingUser(null);
    setFormData(createInitialFormState());
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (user) => {
    setModalMode('edit');
    setEditingUser(user);
    setFormData({
      username: user.username || '',
      full_name: user.full_name || '',
      email: user.email || '',
      role: user.role || 'user',
      password: '',
      confirmPassword: ''
    });
    setFormError('');
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingUser(null);
    setFormError('');
    setSaving(false);
    setModalMode('edit');
    setFormData(createInitialFormState());
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setFormError('');

    const trimmedUsername = formData.username.trim();
    const trimmedFullName = formData.full_name.trim();
    const trimmedEmail = formData.email.trim();
    const selectedRole = formData.role;
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    if (modalMode === 'create' && !trimmedUsername) {
      setFormError('Username wajib diisi.');
      setSaving(false);
      return;
    }

    if (!trimmedFullName) {
      setFormError('Nama lengkap wajib diisi.');
      setSaving(false);
      return;
    }

    if (!trimmedEmail) {
      setFormError('Email wajib diisi.');
      setSaving(false);
      return;
    }

    if ((password && !confirmPassword) || (!password && confirmPassword)) {
      setFormError('Konfirmasi password harus diisi.');
      setSaving(false);
      return;
    }

    if (password || confirmPassword) {
      if (password !== confirmPassword) {
        setFormError('Password dan konfirmasi password tidak sama.');
        setSaving(false);
        return;
      }

      if (password.length < 8) {
        setFormError('Password minimal 8 karakter.');
        setSaving(false);
        return;
      }
    }

    try {
      if (modalMode === 'create') {
        await api.users.create({
          username: trimmedUsername,
          full_name: trimmedFullName,
          email: trimmedEmail,
          role: selectedRole,
          password
        });
        await fetchUsers();
        closeModal();
        alert('User baru berhasil dibuat.');
      } else if (editingUser) {
        const payload = {
          full_name: trimmedFullName,
          email: trimmedEmail,
          role: selectedRole
        };

        if (password) {
          payload.password = password;
        }

        await api.users.update(editingUser.id, payload);
        await fetchUsers();
        closeModal();
        alert('User berhasil diperbarui.');
      }
    } catch (error) {
      console.error('Failed to submit user form:', error);
      setFormError(error.message || 'Terjadi kesalahan saat menyimpan data user.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Hapus akun ${user.full_name || user.username}?`)) {
      return;
    }

    try {
      await api.users.delete(user.id);
      await fetchUsers();
      alert('User berhasil dihapus.');
    } catch (error) {
      console.error('Failed to delete user:', error);
      alert(error.message || 'Gagal menghapus user.');
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      window.location.hash = 'admin/login';
    }
  };

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filteredUsers = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return users
      .filter((user) => {
        const matchesSearch =
          !normalizedSearch ||
          user.username?.toLowerCase().includes(normalizedSearch) ||
          user.full_name?.toLowerCase().includes(normalizedSearch) ||
          user.email?.toLowerCase().includes(normalizedSearch);
        const matchesRole = roleFilter === 'all' || user.role === roleFilter;
        return matchesSearch && matchesRole;
      })
      .sort((a, b) => {
        const dirFactor = sortDir === 'asc' ? 1 : -1;

        if (sortKey === 'full_name') {
          return dirFactor * (a.full_name || '').localeCompare(b.full_name || '');
        }

        if (sortKey === 'username') {
          return dirFactor * (a.username || '').localeCompare(b.username || '');
        }

        if (sortKey === 'role') {
          return dirFactor * (a.role || '').localeCompare(b.role || '');
        }

        const dateA = new Date(a.created_at);
        const dateB = new Date(b.created_at);
        return dirFactor * (dateA - dateB);
      });
  }, [users, searchTerm, roleFilter, sortKey, sortDir]);

  const totalUsers = users.length;
  const totalAdmins = users.filter((u) => u.role === 'admin').length;
  const newestUsers = [...users]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  if (!currentAdmin) {
    return null;
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-header">
          <div className="admin-sidebar-logo">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path d="M9 22V12H15V22" stroke="currentColor" strokeWidth="2" />
            </svg>
            <span>EVENTNIN</span>
          </div>
          <p className="admin-sidebar-subtitle">Admin Panel</p>
        </div>

        <nav className="admin-nav">
          <a href="#admin/dashboard" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" />
              <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" />
              <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" />
              <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" />
            </svg>
            Dashboard
          </a>
          <a href="#admin/events" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2" />
              <line x1="16" y1="2" x2="16" y2="6" stroke="currentColor" strokeWidth="2" />
              <line x1="8" y1="2" x2="8" y2="6" stroke="currentColor" strokeWidth="2" />
            </svg>
            Events
          </a>
          <a href="#admin/users" className="admin-nav-item active">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                stroke="currentColor"
                strokeWidth="2"
              />
              <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
              <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" />
            </svg>
            Users
          </a>
          <a href="#admin/categories" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="3" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" />
              <rect x="14" y="3" width="7" height="7" stroke="currentColor" strokeWidth="2" />
              <rect x="14" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" />
              <rect x="3" y="14" width="7" height="7" stroke="currentColor" strokeWidth="2" />
            </svg>
            Categories
          </a>
          <a href="#admin/bookings" className="admin-nav-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" stroke="currentColor" strokeWidth="2" />
              <polyline points="14 2 14 8 20 8" stroke="currentColor" strokeWidth="2" />
              <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" strokeWidth="2" />
              <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" strokeWidth="2" />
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
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" strokeWidth="2" />
              <polyline points="16 17 21 12 16 7" stroke="currentColor" strokeWidth="2" />
              <line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" strokeWidth="2" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-header">
          <div>
            <h1>User Management</h1>
            <p>Monitor and manage all registered users</p>
          </div>
          <div className="admin-user-info">
            <div className="admin-user-avatar">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" />
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
            <div>
              <p className="admin-user-name">{currentAdmin.username}</p>
              <p className="admin-user-role">Administrator</p>
            </div>
          </div>
        </header>

        <section className="admin-users-stats">
          <div className="admin-users-stat-card">
            <div className="admin-users-icon users-total">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" />
                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
            <div>
              <p className="admin-users-stat-label">Total Users</p>
              <h3 className="admin-users-stat-value">{totalUsers}</h3>
            </div>
          </div>
          <div className="admin-users-stat-card">
            <div className="admin-users-icon users-admins">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 21V19a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" />
                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
                <path d="M22 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" />
                <path d="M15 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
            <div>
              <p className="admin-users-stat-label">Admin Accounts</p>
              <h3 className="admin-users-stat-value">{totalAdmins}</h3>
            </div>
          </div>
          <div className="admin-users-stat-card">
            <div className="admin-users-icon users-new">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                <line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
            <div>
              <p className="admin-users-stat-label">Newest Sign-ups</p>
              <h3 className="admin-users-stat-value">{newestUsers.length}</h3>
            </div>
          </div>
        </section>

        <div className="admin-users-toolbar">
          <div className="admin-users-search">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="2" />
              <path d="m21 21-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              placeholder="Search by name, username, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="admin-users-filters">
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">All Roles</option>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </select>
            <button type="button" className="admin-btn-primary" onClick={openCreateModal}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line x1="12" y1="5" x2="12" y2="19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                <line x1="5" y1="12" x2="19" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Add User
            </button>
            <button className="admin-btn-secondary" onClick={fetchUsers} disabled={loading}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M4.93 4.93a10 10 0 0 1 14.14 0L22 7M2 17l2.93 2.07a10 10 0 0 0 14.14 0"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              Refresh
            </button>
          </div>
        </div>

        <div className="admin-table-container">
          {loading ? (
            <div className="admin-loading">Loading users...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="admin-empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path
                  d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle cx="9" cy="7" r="4" stroke="currentColor" strokeWidth="2" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" stroke="currentColor" strokeWidth="2" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" strokeWidth="2" />
              </svg>
              <h3>No users found</h3>
              <p>Try adjusting the filters or search term</p>
            </div>
          ) : (
            <table className="admin-table admin-users-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort('full_name')} className={sortKey === 'full_name' ? sortDir : ''}>
                    Name
                  </th>
                  <th onClick={() => toggleSort('username')} className={sortKey === 'username' ? sortDir : ''}>
                    Username
                  </th>
                  <th>Email</th>
                  <th onClick={() => toggleSort('role')} className={sortKey === 'role' ? sortDir : ''}>
                    Role
                  </th>
                  <th onClick={() => toggleSort('created_at')} className={sortKey === 'created_at' ? sortDir : ''}>
                    Joined
                  </th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="admin-users-person">
                        <div className="admin-users-avatar">
                          {user.full_name?.charAt(0) || user.username?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="admin-users-name">{user.full_name || '—'}</p>
                          <p className="admin-users-email">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>{user.username}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`admin-badge admin-badge-role-${user.role || 'user'}`}>
                        {user.role === 'admin_big' ? 'Super Admin' : user.role || 'User'}
                      </span>
                    </td>
                    <td>
                      {user.created_at
                        ? new Date(user.created_at).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })
                        : '—'}
                    </td>
                    <td>
                      <div className="admin-users-actions">
                        <button
                          type="button"
                          className="admin-btn-icon admin-btn-edit"
                          onClick={() => openEditModal(user)}
                          title="Edit user"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" stroke="currentColor" strokeWidth="2" />
                            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" strokeWidth="2" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className="admin-btn-icon admin-btn-delete"
                          onClick={() => handleDeleteUser(user)}
                          title="Delete user"
                          disabled={user.id === currentAdmin.id}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <polyline points="3 6 5 6 21 6" stroke="currentColor" strokeWidth="2" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="currentColor" strokeWidth="2" />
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

        <section className="admin-users-recent">
          <div className="admin-content-section">
            <div className="admin-users-recent-header">
              <div>
                <h2>Newest Users</h2>
                <p>Latest sign-ups in the past few entries</p>
              </div>
              <a href="#admin/users" className="admin-link-muted" onClick={(e) => e.preventDefault()}>
                View full list
              </a>
            </div>
            <div className="admin-users-recent-list">
              {newestUsers.map((user) => (
                <div className="admin-users-recent-item" key={user.id}>
                  <div className="admin-users-avatar small">
                    {user.full_name?.charAt(0) || user.username?.charAt(0) || 'U'}
                  </div>
                  <div className="admin-users-recent-info">
                    <p className="admin-users-name">{user.full_name || user.username}</p>
                    <span className="admin-users-email">{user.email}</span>
                  </div>
                  <span className="admin-users-joined">
                    {user.created_at
                      ? new Date(user.created_at).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric'
                        })
                      : '—'}
                  </span>
                </div>
              ))}
              {newestUsers.length === 0 && (
                <div className="admin-empty-state compact">
                  <p>No recent users found</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {showModal && (
          <div className="admin-users-modal-overlay" onClick={closeModal}>
            <div className="admin-users-modal" onClick={(e) => e.stopPropagation()}>
              <div className="admin-users-modal-header">
                <h2>{modalMode === 'create' ? 'Add User' : 'Edit User'}</h2>
                <button className="admin-modal-close" onClick={closeModal}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" strokeWidth="2" />
                    <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" strokeWidth="2" />
                  </svg>
                </button>
              </div>

              <form className="admin-users-modal-form" onSubmit={handleSubmit}>
                <div className="admin-form-group">
                  <label htmlFor="username">Username</label>
                  <input
                    id="username"
                    name="username"
                    type="text"
                    value={formData.username}
                    onChange={handleFormChange}
                    placeholder="Masukkan username"
                    required={modalMode === 'create'}
                    disabled={modalMode === 'edit'}
                  />
                  {modalMode === 'edit' && (
                    <p className="admin-users-hint">Username tidak dapat diubah.</p>
                  )}
                </div>

                <div className="admin-form-group">
                  <label htmlFor="full_name">Full Name</label>
                  <input
                    id="full_name"
                    name="full_name"
                    type="text"
                    value={formData.full_name}
                    onChange={handleFormChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="email">Email</label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleFormChange}
                    placeholder="Enter email address"
                    required
                  />
                </div>

                <div className="admin-form-group">
                  <label htmlFor="role">Role</label>
                  <select
                    id="role"
                    name="role"
                    value={formData.role}
                    onChange={handleFormChange}
                    disabled={editingUser && editingUser.id === currentAdmin.id}
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                  </select>
                  {editingUser && editingUser.id === currentAdmin.id && (
                    <p className="admin-users-hint">Anda tidak dapat mengubah role akun Anda sendiri.</p>
                  )}
                </div>

                <div className="admin-form-group">
                  <label htmlFor="password">
                    {modalMode === 'create' ? 'Password' : 'New Password'}
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleFormChange}
                    placeholder={modalMode === 'create' ? 'Minimal 8 karakter' : 'Kosongkan jika tidak ingin mengubah'}
                    required={modalMode === 'create'}
                  />
                  {modalMode === 'edit' && (
                    <p className="admin-users-hint">Biarkan kosong jika tidak ingin mengganti password.</p>
                  )}
                </div>

                <div className="admin-form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleFormChange}
                    placeholder="Ulangi password"
                    required={modalMode === 'create' || Boolean(formData.password)}
                  />
                </div>

                {formError && <div className="admin-users-error">{formError}</div>}

                <div className="admin-users-modal-footer">
                  <button type="button" className="admin-btn-secondary" onClick={closeModal} disabled={saving}>
                    Cancel
                  </button>
                  <button type="submit" className="admin-btn-primary" disabled={saving}>
                    {saving
                      ? 'Saving...'
                      : modalMode === 'create'
                        ? 'Create User'
                        : 'Save Changes'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminUsers;

