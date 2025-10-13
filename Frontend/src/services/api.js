import axios from 'axios';
import { getApiConfig } from '../config/api';

// Get API configuration
const config = getApiConfig();

// Create axios instance with default configuration
const api = axios.create({
  baseURL: config.baseURL,
  timeout: config.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only clear tokens and reload if it's not a login attempt
      const isLoginAttempt = error.config?.url?.includes('/auth/login');
      if (!isLoginAttempt) {
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.reload();
      }
    }
    return Promise.reject(error);
  }
);

// Authentication API calls
export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  // Get user profile
  getProfile: async () => {
    const response = await api.get('/auth/profile');
    return response.data;
  },

  // Update user profile
  updateProfile: async (userData) => {
    const response = await api.put('/auth/profile', userData);
    return response.data;
  },

  // Logout user
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },
};

// User management API calls
export const userAPI = {
  // Get user by ID
  getUser: async (userId) => {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  },

  // Update user platforms
  updatePlatforms: async (userId, platforms) => {
    const response = await api.put(`/users/${userId}/platforms`, { platforms });
    return response.data;
  },

  // Get user statistics
  getStats: async (userId) => {
    const response = await api.get(`/users/${userId}/stats`);
    return response.data;
  },

  // Get user activity
  getActivity: async (userId, platform = null) => {
    const params = platform ? { platform } : {};
    const response = await api.get(`/users/${userId}/activity`, { params });
    return response.data;
  },

  // Delete user account
  deleteUser: async (userId) => {
    const response = await api.delete(`/users/${userId}`);
    return response.data;
  },
};

// Platform API calls
export const platformAPI = {
  // Get platform data
  getPlatformData: async (platform) => {
    const response = await api.get(`/platforms/${platform}`);
    return response.data;
  },

  // Sync platform data
  syncPlatform: async (platform, username) => {
    const response = await api.post(`/platforms/${platform}/sync`, { username });
    return response.data;
  },
};

// Health check
export const healthCheck = async () => {
  const response = await api.get('/health');
  return response.data;
};

export default api;
