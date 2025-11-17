const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Origin', 'X-Requested-With', 'Content-Type', 'Accept', 'Authorization']
}));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Import database connection
const db = require('./config/database');

// Import routes
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');
const categoryRoutes = require('./routes/categories');
const wishlistRoutes = require('./routes/wishlist');
const organizerRoutes = require('./routes/organizer');
const bookingRoutes = require('./routes/bookings');
const reportsRoutes = require('./routes/reports');
const blogRoutes = require('./routes/blogs');

// Route sederhana untuk testing
app.get('/', (req, res) => {
  res.json({ 
    message: 'Backend API berjalan dengan baik!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth/*',
      events: '/api/events/*',
      wishlist: '/api/wishlist/*',
      blogs: '/api/blogs/*',
      health: '/'
    }
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/organizer', organizerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/blogs', blogRoutes);

// Start server
app.listen(PORT, () => {
  console.log('Server berjalan di http://localhost:' + PORT);
});