import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { storage } from '../utils/storage';

// API base URL - change this for production
const API_BASE_URL = __DEV__
  ? 'http://localhost:3000/api/v1'  // For iOS simulator and Web
  : 'https://api.smartbooks.io/api/v1';

// For Android emulator, use: 'http://10.0.2.2:3000/api/v1'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await storage.getItem('accessToken');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.log('Error getting token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired, try to refresh
      try {
        const refreshToken = await storage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken, refreshToken: newRefreshToken } = response.data;
          await storage.setItem('accessToken', accessToken);
          await storage.setItem('refreshToken', newRefreshToken);

          // Retry the original request
          if (error.config) {
            error.config.headers.Authorization = `Bearer ${accessToken}`;
            return api.request(error.config);
          }
        }
      } catch (refreshError) {
        // Refresh failed, clear tokens and redirect to login
        await storage.removeItem('accessToken');
        await storage.removeItem('refreshToken');
      }
    }

    return Promise.reject(error);
  }
);

export default api;
