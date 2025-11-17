import React, { useEffect, useState } from 'react';
import './UserSettingsPage.css';
import api from '../services/api';

const defaultPreferences = {
  emailNotifications: true,
  smsNotifications: false,
  marketingEmails: false,
  theme: 'light'
};

const loadPreferences = () => {
  try {
    const saved = localStorage.getItem('user_preferences');
    return saved ? { ...defaultPreferences, ...JSON.parse(saved) } : defaultPreferences;
  } catch (error) {
    console.error('Failed to parse preferences:', error);
    return defaultPreferences;
  }
};

const UserSettingsPage = () => {
  const [userInfo, setUserInfo] = useState(null);
  const [profileForm, setProfileForm] = useState({
    full_name: '',
    email: ''
  });
  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  });
  const [preferences, setPreferences] = useState(loadPreferences);
  const [loading, setLoading] = useState(true);
  const [profileStatus, setProfileStatus] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passwordStatus, setPasswordStatus] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [altEmail, setAltEmail] = useState(false);

  useEffect(() => {
    const isAuthenticated = api.auth.isAuthenticated();
    if (!isAuthenticated) {
      window.location.hash = 'login';
      return;
    }
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const response = await api.auth.getProfile();
      const user = response.user;
      setUserInfo(user);
      setProfileForm({
        full_name: user?.full_name || '',
        email: user?.email || ''
      });
    } catch (error) {
      console.error('Failed to load profile:', error);
      setProfileError(error.message || 'Gagal memuat profil');
    } finally {
      setLoading(false);
    }
  };

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({
      ...prev,
      [name]: value
    }));
    setProfileError('');
    setProfileStatus('');
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({
      ...prev,
      [name]: value
    }));
    setPasswordError('');
    setPasswordStatus('');
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileStatus('');
    setProfileError('');

    if (!profileForm.full_name || !profileForm.email) {
      setProfileError('Nama lengkap dan email wajib diisi.');
      return;
    }

    try {
      const response = await api.auth.updateProfile(profileForm);
      setProfileStatus('Profil berhasil diperbarui.');
      setUserInfo(response.user);
      const storedUser = api.auth.getCurrentUser();
      if (storedUser) {
        const updatedUser = {
          ...storedUser,
          full_name: response.user.full_name,
          email: response.user.email
        };
        localStorage.setItem('user', JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error('Update profile error:', error);
      setProfileError(error.message || 'Gagal memperbarui profil.');
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordStatus('');
    setPasswordError('');

    if (
      !passwordForm.current_password ||
      !passwordForm.new_password ||
      !passwordForm.confirm_password
    ) {
      setPasswordError('Lengkapi semua field password.');
      return;
    }

    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setPasswordError('Password baru dan konfirmasi tidak sama.');
      return;
    }

    if (passwordForm.new_password.length < 8) {
      setPasswordError('Password baru minimal 8 karakter.');
      return;
    }

    try {
      await api.auth.changePassword({
        current_password: passwordForm.current_password,
        new_password: passwordForm.new_password
      });
      setPasswordStatus('Password berhasil diperbarui.');
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: ''
      });
    } catch (error) {
      console.error('Change password error:', error);
      setPasswordError(error.message || 'Gagal mengganti password.');
    }
  };

  const handlePreferenceToggle = (name) => {
    setPreferences((prev) => {
      const updated = { ...prev, [name]: !prev[name] };
      localStorage.setItem('user_preferences', JSON.stringify(updated));
      return updated;
    });
  };

  const handleThemeChange = (e) => {
    const value = e.target.value;
    setPreferences((prev) => {
      const updated = { ...prev, theme: value };
      localStorage.setItem('user_preferences', JSON.stringify(updated));
      return updated;
    });
  };

  if (loading) {
    return (
      <div className="user-settings-page loading-state">
        <div className="user-settings-loader"></div>
        <p>Loading settings...</p>
      </div>
    );
  }

  if (!userInfo) {
    return null;
  }

  const sidebarItems = [
    'General',
    'Edit Profile',
    'Password',
    'Social Profiles',
    'Company',
    'Payouts',
    'Teams',
    'Email Notifications',
    'Billing',
    'Sessions',
    'Applications',
    'Privacy & Security'
  ];

  return (
    <div className="user-settings-page">
      {/* Animated Background Elements */}
      <div className="user-settings-animated-bg">
        <div className="user-settings-gradient-orb user-settings-orb-1"></div>
        <div className="user-settings-gradient-orb user-settings-orb-2"></div>
        <div className="user-settings-gradient-orb user-settings-orb-3"></div>
      </div>

      <div className="user-settings-hero">
        <div>
          <p className="user-settings-label">Settings</p>
          <h1>Account & Preferences</h1>
          <p className="user-settings-subtitle">
            Kelola username, email, password, dan preferensi notifikasi dalam tampilan yang simpel.
          </p>
        </div>
        <div className="user-settings-hero-cta">
          <span>Go Pro</span>
          <p>Dapatkan akses fitur premium Eventify</p>
        </div>
      </div>

      <div className="user-settings-layout">
        <aside className="user-settings-sidebar">
          <div className="user-settings-profile-card">
            <div className="user-settings-avatar">
              {(userInfo.full_name || userInfo.username || 'U').charAt(0)}
            </div>
            <div>
              <p className="user-settings-name">{userInfo.full_name || userInfo.username}</p>
              <p className="user-settings-email">{userInfo.email}</p>
            </div>
          </div>

          <nav className="user-settings-nav">
            {sidebarItems.map((item, index) => (
              <button
                key={item}
                className={`user-settings-nav-item ${index === 0 ? 'active' : ''}`}
                type="button"
              >
                {item}
              </button>
            ))}
          </nav>
        </aside>

        <div className="user-settings-content">
          <section className="user-settings-panel" id="general">
            <div className="user-settings-panel-header">
              <div>
                <h2>General</h2>
                <p>Perbarui username dan email utama akun Anda.</p>
              </div>
            </div>

            <form className="user-settings-form inline" onSubmit={handleProfileSubmit}>
              <div className="user-settings-two-column">
                <label>
                  Username
                  <input type="text" value={userInfo.username} disabled readOnly />
                  <small className="user-settings-hint">
                    URL profil: https://eventnin.com/{userInfo.username}
                  </small>
                </label>

                <label>
                  Account Email
                  <input
                    type="email"
                    name="email"
                    value={profileForm.email}
                    onChange={handleProfileChange}
                    placeholder="Email aktif"
                    required
                  />
                </label>
              </div>

              <label className="user-settings-checkbox">
                <input
                  type="checkbox"
                  checked={altEmail}
                  onChange={() => setAltEmail((prev) => !prev)}
                />
                Use a different email for project requests and messages
              </label>

              {profileError && <div className="user-settings-error">{profileError}</div>}
              {profileStatus && <div className="user-settings-success">{profileStatus}</div>}

              <div className="user-settings-actions">
                <button type="submit" className="user-settings-btn primary">
                  Save Changes
                </button>
              </div>
            </form>
          </section>

          <section className="user-settings-panel" id="profile">
            <div className="user-settings-panel-header">
              <div>
                <h2>Edit Profile</h2>
                <p>Lengkapi nama lengkap dan informasi dasar Anda.</p>
              </div>
            </div>
            <form className="user-settings-form" onSubmit={handleProfileSubmit}>
              <label>
                Full Name
                <input
                  type="text"
                  name="full_name"
                  value={profileForm.full_name}
                  onChange={handleProfileChange}
                  placeholder="Masukkan nama lengkap"
                  required
                />
              </label>

              {profileError && <div className="user-settings-error">{profileError}</div>}
              {profileStatus && <div className="user-settings-success">{profileStatus}</div>}

              <button type="submit" className="user-settings-btn secondary">
                Update Profile
              </button>
            </form>
          </section>

          <section className="user-settings-panel" id="password">
            <div className="user-settings-panel-header">
              <div>
                <h2>Password</h2>
                <p>Gunakan kombinasi kuat dan ganti secara berkala.</p>
              </div>
            </div>
            <form className="user-settings-form" onSubmit={handlePasswordSubmit}>
              <label>
                Current Password
                <input
                  type="password"
                  name="current_password"
                  value={passwordForm.current_password}
                  onChange={handlePasswordChange}
                  placeholder="Masukkan password saat ini"
                  required
                />
              </label>

              <div className="user-settings-two-column">
                <label>
                  New Password
                  <input
                    type="password"
                    name="new_password"
                    value={passwordForm.new_password}
                    onChange={handlePasswordChange}
                    placeholder="Minimal 8 karakter"
                    required
                  />
                </label>
                <label>
                  Confirm Password
                  <input
                    type="password"
                    name="confirm_password"
                    value={passwordForm.confirm_password}
                    onChange={handlePasswordChange}
                    placeholder="Ulangi password baru"
                    required
                  />
                </label>
              </div>

              {passwordError && <div className="user-settings-error">{passwordError}</div>}
              {passwordStatus && <div className="user-settings-success">{passwordStatus}</div>}

              <button type="submit" className="user-settings-btn primary">
                Update Password
              </button>
            </form>
          </section>

          <section className="user-settings-panel" id="notifications">
            <div className="user-settings-panel-header">
              <div>
                <h2>Email Notifications</h2>
                <p>Pilih jenis notifikasi yang ingin Anda terima.</p>
              </div>
            </div>
            <div className="user-settings-toggle-list">
              <label className="user-settings-toggle">
                <input
                  type="checkbox"
                  checked={preferences.emailNotifications}
                  onChange={() => handlePreferenceToggle('emailNotifications')}
                />
                <span>
                  General Emails
                  <small>Update event, bukti pembayaran, dan info akun.</small>
                </span>
              </label>
              <label className="user-settings-toggle">
                <input
                  type="checkbox"
                  checked={preferences.smsNotifications}
                  onChange={() => handlePreferenceToggle('smsNotifications')}
                />
                <span>
                  SMS Reminders
                  <small>Pengingat event menjelang hari H melalui SMS.</small>
                </span>
              </label>
              <label className="user-settings-toggle">
                <input
                  type="checkbox"
                  checked={preferences.marketingEmails}
                  onChange={() => handlePreferenceToggle('marketingEmails')}
                />
                <span>
                  Promo & Campaign
                  <small>Newsletter, promo tiket, dan rekomendasi event.</small>
                </span>
              </label>
            </div>
          </section>

          <section className="user-settings-panel" id="appearance">
            <div className="user-settings-panel-header">
              <div>
                <h2>Appearance</h2>
                <p>Sesuaikan tema agar sesuai dengan gaya Anda.</p>
              </div>
            </div>
            <div className="user-settings-theme">
              <label>
                <input
                  type="radio"
                  name="theme"
                  value="light"
                  checked={preferences.theme === 'light'}
                  onChange={handleThemeChange}
                />
                <div className="user-settings-theme-card light">
                  <span>Light Mode</span>
                  <small>Tampilan bersih seperti landing page Eventify.</small>
                </div>
              </label>
              <label>
                <input
                  type="radio"
                  name="theme"
                  value="dark"
                  checked={preferences.theme === 'dark'}
                  onChange={handleThemeChange}
                />
                <div className="user-settings-theme-card dark">
                  <span>Dark Mode</span>
                  <small>Ideal untuk kondisi minim cahaya.</small>
                </div>
              </label>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default UserSettingsPage;