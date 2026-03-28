// MongoDB-based authentication service
import axios from 'axios';

// Base API URL - Update this to match your backend server
const API_BASE_URL = 'http://localhost:5000/api';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const userData = JSON.parse(localStorage.getItem('userData'));
  if (userData && userData.token) {
    config.headers.Authorization = `Bearer ${userData.token}`;
  }
  return config;
});

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Token expired or invalid, clear user data
      localStorage.removeItem('userData');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Login function
export const login = async (email, password) => {
  try {
    const response = await api.post('/auth/login', {
      email,
      password,
    });
    
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Login failed');
  }
};

// Register function
export const register = async (name, email, password) => {
  try {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
    });
    
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Registration failed');
  }
};

// Get user profile
export const getUserProfile = async () => {
  try {
    const response = await api.get('/auth/profile');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to get user profile');
  }
};

// Update user profile
export const updateUserProfile = async (userData) => {
  try {
    const response = await api.put('/auth/profile', userData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.message || 'Failed to update profile');
  }
};

// Google Sign-In function (simulated)
export const googleSignIn = async (googleToken) => {
  try {
    // For now, we'll simulate Google login
    // In production, you would send the Google token to your backend
    // and verify it with Google's APIs
    throw new Error('Google Sign-In not implemented with MongoDB yet');
  } catch (error) {
    throw new Error('Google authentication failed');
  }
};

// Forgot password function
export const forgotPassword = async (email) => {
  try {
    // For now, we'll return a success message
    // In production, you would implement password reset functionality
    throw new Error('Password reset not implemented yet');
  } catch (error) {
    throw new Error('Password reset failed');
  }
};