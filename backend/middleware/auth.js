const jwt = require('jsonwebtoken');

// Verify JWT token
exports.verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      success: false,
      code: 'AUTH_003',
      message: 'Token tidak ditemukan'
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        code: 'AUTH_003',
        message: 'Token expired'
      });
    }
    return res.status(401).json({
      success: false,
      code: 'AUTH_004',
      message: 'Token tidak valid'
    });
  }
};

// Check if user is admin
exports.isAdmin = (req, res, next) => {
  if (req.user.role !== 'admin' && req.user.role !== 'admin_big') {
    return res.status(403).json({
      success: false,
      code: 'AUTH_004',
      message: 'Akses ditolak. Hanya admin yang dapat mengakses'
    });
  }
  next();
};

// Check if user is admin_big
exports.isAdminBig = (req, res, next) => {
  if (req.user.role !== 'admin_big') {
    return res.status(403).json({
      success: false,
      code: 'AUTH_004',
      message: 'Akses ditolak. Hanya admin big yang dapat mengakses'
    });
  }
  next();
};

// Alias for authenticateToken
exports.authenticateToken = exports.verifyToken;
