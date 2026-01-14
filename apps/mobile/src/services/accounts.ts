import api from './api';
import { Account, PaginatedResponse } from '../types';

export interface AccountQueryParams {
  type?: string;
  level?: number;
  isActive?: boolean;
  keyword?: string;
}

export const accountsService = {
  async getAccounts(params: AccountQueryParams = {}): Promise<Account[]> {
    const response = await api.get('/accounts', { params });
    return response.data.data || response.data;
  },

  async getAccountTree(): Promise<Account[]> {
    const response = await api.get('/accounts/tree');
    return response.data;
  },

  async getAccount(id: string): Promise<Account> {
    const response = await api.get(`/accounts/${id}`);
    return response.data;
  },

  async searchAccounts(keyword: string): Promise<Account[]> {
    const response = await api.get('/accounts', {
      params: { keyword, isActive: true },
    });
    return response.data.data || response.data;
  },
};
