import axios from 'axios';
import { PERFORMANCE_CONFIG } from './performance';

// Get the base URL from environment variables or use a default
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const API_CONFIG = {
  baseURL: BASE_URL,
  timeout: PERFORMANCE_CONFIG.api.timeout,
  maxRetries: PERFORMANCE_CONFIG.api.retry.maxRetries,
  retryDelay: PERFORMANCE_CONFIG.api.retry.retryDelay,
  endpoints: {
    health: '/api/health',
    clinics: '/api/clinics',
    auth: '/api/auth',
    volunteers: '/api/volunteers',
    liveStream: '/api/live-stream/config'
  }
};

const axiosInstance = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: true,
});

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Log request details in development
    if (import.meta.env.DEV) {
      console.log(`Request: ${config.method?.toUpperCase()} ${config.url}`, config);
    }
    
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Log response details in development
    if (import.meta.env.DEV) {
      console.log(`Response: ${response.status} ${response.config.url}`, response.data);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Log error details in development
    if (import.meta.env.DEV) {
      console.error('API Error:', {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message
      });
    }

    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
      return Promise.reject(new Error('Session expired. Please login again.'));
    }

    // Handle retry logic
    if (
      error.response?.status >= 500 ||
      error.response?.status === 429 ||
      error.code === 'ECONNABORTED' ||
      error.code === 'ERR_NETWORK'
    ) {
      if (!originalRequest._retry && originalRequest._retryCount < API_CONFIG.maxRetries) {
        originalRequest._retry = true;
        originalRequest._retryCount = (originalRequest._retryCount || 0) + 1;

        // Exponential backoff
        const delay = API_CONFIG.retryDelay * Math.pow(2, originalRequest._retryCount - 1);
        await new Promise(resolve => setTimeout(resolve, delay));

        return axiosInstance(originalRequest);
      }
    }

    // Handle specific error cases with detailed messages
    if (error.code === 'ERR_NETWORK') {
      return Promise.reject(new Error(`Network error: Unable to connect to server at ${API_CONFIG.baseURL}. Please check your internet connection and server status.`));
    }

    if (error.code === 'ECONNABORTED') {
      return Promise.reject(new Error(`Request timeout: Server at ${API_CONFIG.baseURL} took too long to respond. Please try again later.`));
    }

    if (error.response?.status === 429) {
      return Promise.reject(new Error('Rate limit exceeded: Too many requests. Please try again later.'));
    }

    if (error.response?.status === 503) {
      return Promise.reject(new Error('Service unavailable: The server is currently under maintenance. Please try again later.'));
    }

    // Handle 404 Not Found
    if (error.response?.status === 404) {
      return Promise.reject(new Error(`Resource not found: ${error.config?.url}`));
    }

    // Handle other errors
    const errorMessage = error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(errorMessage));
  }
);

export default axiosInstance; 