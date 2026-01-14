import api from './api';
import { storage } from '../utils/storage';
import { AuthResponse } from '../types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  companyName?: string;
}

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/login', data);
    const { accessToken, refreshToken, user } = response.data;

    // Store tokens
    await storage.setItem('accessToken', accessToken);
    await storage.setItem('refreshToken', refreshToken);
    await storage.setItem('user', JSON.stringify(user));

    return response.data;
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>('/auth/register', data);
    const { accessToken, refreshToken, user } = response.data;

    await storage.setItem('accessToken', accessToken);
    await storage.setItem('refreshToken', refreshToken);
    await storage.setItem('user', JSON.stringify(user));

    return response.data;
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      // Ignore logout errors
    } finally {
      await storage.removeItem('accessToken');
      await storage.removeItem('refreshToken');
      await storage.removeItem('user');
    }
  },

  async getStoredUser() {
    try {
      const userStr = await storage.getItem('user');
      if (userStr) {
        return JSON.parse(userStr);
      }
    } catch (error) {
      console.log('Error getting stored user:', error);
    }
    return null;
  },

  async getAccessToken(): Promise<string | null> {
    return storage.getItem('accessToken');
  },

  async isAuthenticated(): Promise<boolean> {
    const token = await storage.getItem('accessToken');
    return !!token;
  },

  async getProfile() {
    const response = await api.get('/auth/profile');
    return response.data;
  },
};
