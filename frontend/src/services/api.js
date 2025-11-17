import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Create axios instance with default config
const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for better error handling
axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      // Server responded with error status
      console.error('API Error Response:', error.response.status, error.response.data);
    } else if (error.request) {
      // Request was made but no response received
      console.error('API Error Request:', error.request);
    } else {
      // Something else happened
      console.error('API Error Message:', error.message);
    }
    return Promise.reject(error);
  }
);

const api = {
  API_URL, // Export the API_URL
  // Authentication
  auth: {
    register: async (userData) => {
      try {
        const response = await axiosInstance.post('/auth/register', userData);
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    login: async (credentials) => {
      try {
        const response = await axiosInstance.post('/auth/login', credentials);
        if (response.data.token) {
          localStorage.setItem('token', response.data.token);
          localStorage.setItem('user', JSON.stringify(response.data.user));
        }
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    logout: async () => {
      try {
        await axiosInstance.post('/auth/logout');
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } catch (error) {
        // Clear local storage even if request fails
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        throw error.response?.data || error;
      }
    },

    getProfile: async () => {
      try {
        const response = await axiosInstance.get('/auth/profile');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    updateProfile: async (profileData) => {
      try {
        const response = await axiosInstance.put('/auth/profile', profileData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    changePassword: async (passwordData) => {
      try {
        const response = await axiosInstance.put('/auth/password', passwordData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getCurrentUser: () => {
      const userStr = localStorage.getItem('user');
      return userStr ? JSON.parse(userStr) : null;
    },

    isAuthenticated: () => {
      return !!localStorage.getItem('token');
    }
  },

  // Users (Admin)
  users: {
    getAll: async () => {
      try {
        const response = await axiosInstance.get('/auth/users');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getBannedOrganizers: async () => {
      try {
        const response = await axiosInstance.get('/auth/banned-organizers');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    create: async (data) => {
      try {
        const response = await axiosInstance.post('/auth/users', data);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    update: async (id, data) => {
      try {
        const response = await axiosInstance.put(`/auth/users/${id}`, data);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    delete: async (id) => {
      try {
        const response = await axiosInstance.delete(`/auth/users/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  },

  // Events
  events: {
    getAll: async () => {
      try {
        const response = await axiosInstance.get('/events');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getByOrganizerId: async (organizerId) => {
      try {
        const response = await axiosInstance.get(`/events/organizer/${organizerId}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    deleteByOrganizer: async (organizerId) => {
      try {
        const response = await axiosInstance.delete(`/events/organizer/${organizerId}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getById: async (id) => {
      try {
        const response = await axiosInstance.get(`/events/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    create: async (eventData) => {
      try {
        const response = await axiosInstance.post('/events', eventData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    update: async (id, eventData) => {
      try {
        const response = await axiosInstance.put(`/events/${id}`, eventData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    delete: async (id) => {
      try {
        const response = await axiosInstance.delete(`/events/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  },

  // Categories
  categories: {
    getAll: async (includeInactive = false) => {
      try {
        const response = await axiosInstance.get(`/categories?includeInactive=${includeInactive}`);
        return response.data.categories || response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getById: async (id) => {
      try {
        const response = await axiosInstance.get(`/categories/${id}`);
        return response.data.category || response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    create: async (categoryData) => {
      try {
        const response = await axiosInstance.post('/categories', categoryData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    update: async (id, categoryData) => {
      try {
        const response = await axiosInstance.put(`/categories/${id}`, categoryData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    delete: async (id) => {
      try {
        const response = await axiosInstance.delete(`/categories/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  },

  // Wishlist
  wishlist: {
    getAll: async () => {
      try {
        const response = await axiosInstance.get('/wishlist');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getIds: async () => {
      try {
        const response = await axiosInstance.get('/wishlist/ids');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    add: async (eventId) => {
      try {
        const response = await axiosInstance.post(`/wishlist/${eventId}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    remove: async (eventId) => {
      try {
        const response = await axiosInstance.delete(`/wishlist/${eventId}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    check: async (eventId) => {
      try {
        const response = await axiosInstance.get(`/wishlist/check/${eventId}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  },

  // Bookings
  bookings: {
    getByEventId: async (eventId) => {
      try {
        const response = await axiosInstance.get(`/bookings/event/${eventId}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getByOrganizerId: async (organizerId) => {
      try {
        const response = await axiosInstance.get(`/bookings/organizer/${organizerId}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getMyBookings: async () => {
      try {
        const response = await axiosInstance.get('/bookings/my-bookings');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    create: async (bookingData) => {
      try {
        const response = await axiosInstance.post('/bookings', bookingData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  },

  // Blogs
  blogs: {
    // Get all published blogs (public)
    getAll: async () => {
      try {
        const response = await axiosInstance.get('/blogs');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    // Get blog by ID (public)
    getById: async (id) => {
      try {
        const response = await axiosInstance.get(`/blogs/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    // Get featured blogs
    getFeatured: async () => {
      try {
        const response = await axiosInstance.get('/blogs/featured');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    // Get my blogs (organizer)
    getMyBlogs: async () => {
      try {
        const response = await axiosInstance.get('/blogs/my-blogs');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    // Get all blogs (admin)
    getAllAdmin: async () => {
      try {
        const response = await axiosInstance.get('/blogs/admin/all');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    // Create blog
    create: async (blogData) => {
      try {
        const response = await axiosInstance.post('/blogs', blogData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    // Update blog
    update: async (id, blogData) => {
      try {
        const response = await axiosInstance.put(`/blogs/${id}`, blogData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    // Delete blog
    delete: async (id) => {
      try {
        const response = await axiosInstance.delete(`/blogs/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  },

  // Organizer
  organizer: {
    getProfileById: async (userId) => {
      try {
        const response = await axiosInstance.get(`/organizer/profile/${userId}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  },

  // Reports
  reports: {
    getAll: async () => {
      try {
        const response = await axiosInstance.get('/reports');
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    getById: async (id) => {
      try {
        const response = await axiosInstance.get(`/reports/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    create: async (reportData) => {
      try {
        const response = await axiosInstance.post('/reports', reportData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    update: async (id, updateData) => {
      try {
        const response = await axiosInstance.put(`/reports/${id}`, updateData);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    },

    delete: async (id) => {
      try {
        const response = await axiosInstance.delete(`/reports/${id}`);
        return response.data;
      } catch (error) {
        throw error.response?.data || error;
      }
    }
  }
};

export default api;
export { axiosInstance, API_URL }; // Export axiosInstance and API_URL for use in components
