import api from './api';
import { Voucher, CreateVoucherDto, PaginatedResponse } from '../types';

export interface VoucherQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  keyword?: string;
}

export const vouchersService = {
  async getVouchers(params: VoucherQueryParams = {}): Promise<PaginatedResponse<Voucher>> {
    const response = await api.get('/vouchers', { params });
    return response.data;
  },

  async getVoucher(id: string): Promise<Voucher> {
    const response = await api.get(`/vouchers/${id}`);
    return response.data;
  },

  async createVoucher(data: CreateVoucherDto): Promise<Voucher> {
    const response = await api.post('/vouchers', data);
    return response.data;
  },

  async updateVoucher(id: string, data: Partial<CreateVoucherDto>): Promise<Voucher> {
    const response = await api.patch(`/vouchers/${id}`, data);
    return response.data;
  },

  async deleteVoucher(id: string): Promise<void> {
    await api.delete(`/vouchers/${id}`);
  },

  async postVoucher(id: string): Promise<Voucher> {
    const response = await api.post(`/vouchers/${id}/post`);
    return response.data;
  },

  async unpostVoucher(id: string): Promise<Voucher> {
    const response = await api.post(`/vouchers/${id}/unpost`);
    return response.data;
  },

  async getNextVoucherNumber(type: string = 'GENERAL'): Promise<string> {
    const response = await api.get('/vouchers/next-number', { params: { type } });
    return response.data.number;
  },
};
