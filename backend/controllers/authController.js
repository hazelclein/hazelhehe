const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/database');

// Register new user
exports.register = async (req, res) => {
  try {
    const { username, email, password, full_name } = req.body;

    // Validation
    if (!username || !email || !password || !full_name) {
      return res.status(400).json({
        success: false,
        code: 'AUTH_001',
        message: 'Semua field harus diisi'
      });
    }

    // Check if email already exists
    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        code: 'AUTH_005',
        message: 'Email sudah terdaftar'
      });
    }

    // Check if username already exists
    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        code: 'AUTH_005',
        message: 'Username sudah digunakan'
      });
    }

    // Password validation (minimum 8 characters)
    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        code: 'AUTH_006',
        message: 'Password minimal 8 karakter'
      });
    }

    // Create user
    const user = await User.create({ username, email, password, full_name });

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat registrasi'
    });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        code: 'AUTH_001',
        message: 'Email dan password harus diisi'
      });
    }

    // Find user by email
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json({
        success: false,
        code: 'AUTH_001',
        message: 'Email atau password salah'
      });
    }

    // Check if user is banned (has organizer profile but role is 'user')
    if (user.role === 'user') {
      // Check if user has an organizer profile
      const [organizerProfile] = await db.query(
        'SELECT * FROM organizer_profiles WHERE user_id = ?',
        [user.id]
      );
      
      if (organizerProfile.length > 0) {
        return res.status(403).json({
          success: false,
          code: 'AUTH_002',
          message: 'Akun Anda telah dibanned oleh admin. Silakan hubungi admin untuk informasi lebih lanjut.'
        });
      }
    }

    // Compare password
    const isPasswordValid = await User.comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        code: 'AUTH_001',
        message: 'Email atau password salah'
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      success: true,
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat login'
    });
  }
};

// Get current user profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan'
      });
    }

    res.json({
      success: true,
      user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil profil'
    });
  }
};

// Logout (client-side will remove token)
exports.logout = (req, res) => {
  res.json({
    success: true,
    message: 'Logout berhasil'
  });
};

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.getAll();
    res.json({
      success: true,
      users
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data user'
    });
  }
};

// Get banned organizers (admin only)
exports.getBannedOrganizers = async (req, res) => {
  try {
    const organizers = await User.getBannedOrganizers();
    res.json({
      success: true,
      organizers
    });
  } catch (error) {
    console.error('Get banned organizers error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data organizer yang dibanned'
    });
  }
};

// Update user (admin only)
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { full_name, email, role, password, banned_date, was_organizer } = req.body;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan'
      });
    }

    if (role && !['user', 'admin', 'organizer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role tidak valid'
      });
    }

    if (req.user.id === Number(id) && role && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Anda tidak dapat mengubah role akun Anda sendiri'
      });
    }

    const updatePayload = {};

    if (full_name !== undefined) updatePayload.full_name = full_name;
    if (email !== undefined) updatePayload.email = email;
    if (role !== undefined) updatePayload.role = role;
    if (banned_date !== undefined) updatePayload.banned_date = banned_date;
    if (was_organizer !== undefined) updatePayload.was_organizer = was_organizer;

    if (password) {
      if (password.length < 8) {
        return res.status(400).json({
          success: false,
          message: 'Password minimal 8 karakter'
        });
      }
      updatePayload.password = await bcrypt.hash(password, 10);
    }

    if (Object.keys(updatePayload).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada perubahan yang dikirim'
      });
    }

    try {
      await User.update(id, updatePayload);
    } catch (error) {
      if (error.code === 'ER_DUP_ENTRY') {
        return res.status(400).json({
          success: false,
          message: 'Email atau username sudah digunakan'
        });
      }
      throw error;
    }

    const updatedUser = await User.findById(id);

    res.json({
      success: true,
      message: 'User berhasil diperbarui',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memperbarui user'
    });
  }
};

// Delete user (admin only)
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (req.user.id === Number(id)) {
      return res.status(400).json({
        success: false,
        message: 'Anda tidak dapat menghapus akun Anda sendiri'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan'
      });
    }

    await User.delete(id);

    res.json({
      success: true,
      message: 'User berhasil dihapus'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menghapus user'
    });
  }
};

// Create user (admin only)
exports.createUser = async (req, res) => {
  try {
    const { username, email, full_name, password, role = 'user' } = req.body;

    if (!username || !email || !full_name || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, full name, dan password wajib diisi'
      });
    }

    if (!['user', 'admin', 'organizer'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role tidak valid'
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 8 karakter'
      });
    }

    const existingEmail = await User.findByEmail(email);
    if (existingEmail) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah terdaftar'
      });
    }

    const existingUsername = await User.findByUsername(username);
    if (existingUsername) {
      return res.status(400).json({
        success: false,
        message: 'Username sudah digunakan'
      });
    }

    const newUser = await User.create({ username, email, full_name, password, role });

    res.status(201).json({
      success: true,
      message: 'User berhasil dibuat',
      user: newUser
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat user'
    });
  }
};

// Update own profile
exports.updateProfile = async (req, res) => {
  try {
    const { full_name, email } = req.body;

    if (!full_name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Nama lengkap dan email wajib diisi'
      });
    }

    // Check email uniqueness if changed
    const existingEmail = await User.findByEmail(email);
    if (existingEmail && existingEmail.id !== req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'Email sudah digunakan'
      });
    }

    await User.update(req.user.id, { full_name, email });
    const updatedUser = await User.findById(req.user.id);

    res.json({
      success: true,
      message: 'Profil berhasil diperbarui',
      user: updatedUser
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memperbarui profil'
    });
  }
};

// Change password
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password } = req.body;

    if (!current_password || !new_password) {
      return res.status(400).json({
        success: false,
        message: 'Password saat ini dan password baru wajib diisi'
      });
    }

    if (new_password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password baru minimal 8 karakter'
      });
    }

    const user = await User.findByIdWithPassword(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan'
      });
    }

    const isMatch = await bcrypt.compare(current_password, user.password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Password saat ini tidak sesuai'
      });
    }

    const hashed = await bcrypt.hash(new_password, 10);
    await User.update(req.user.id, { password: hashed });

    res.json({
      success: true,
      message: 'Password berhasil diperbarui'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengganti password'
    });
  }
};
