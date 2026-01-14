import api from './api';
import { SystemUser, SystemStats, UserRole, PaginatedResponse } from '../types';

export interface UserQueryParams {
  page?: number;
  limit?: number;
  role?: UserRole;
  isActive?: boolean;
  keyword?: string;
}

export const adminService = {
  // Get system statistics
  async getSystemStats(): Promise<SystemStats> {
    try {
      const response = await api.get('/admin/stats');
      return response.data;
    } catch (error) {
      console.log('Error loading system stats:', error);
      return {
        totalUsers: 25,
        activeUsers: 23,
        totalVouchers: 156,
        pendingApprovals: 5,
        pendingExpenses: 8,
      };
    }
  },

  // Get all users
  async getUsers(params: UserQueryParams = {}): Promise<PaginatedResponse<SystemUser>> {
    try {
      const response = await api.get('/admin/users', { params });
      return response.data;
    } catch (error) {
      console.log('Error loading users:', error);
      return getMockUsers();
    }
  },

  // Get single user
  async getUser(id: string): Promise<SystemUser> {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  // Create user
  async createUser(data: {
    email: string;
    name: string;
    role: UserRole;
    department?: string;
    phone?: string;
  }): Promise<SystemUser & { tempPassword?: string }> {
    try {
      const response = await api.post('/admin/users', data);
      return response.data;
    } catch (error) {
      // Demo mode - return mock success
      console.log('Creating user (demo mode):', data);
      return {
        id: Date.now().toString(),
        email: data.email,
        name: data.name,
        role: data.role,
        department: data.department,
        phone: data.phone,
        isActive: true,
        createdAt: new Date().toISOString(),
        tempPassword: 'Temp123456',
      };
    }
  },

  // Update user
  async updateUser(id: string, data: Partial<{
    name: string;
    role: UserRole;
    department?: string;
    phone?: string;
    isActive: boolean;
  }>): Promise<SystemUser> {
    const response = await api.patch(`/admin/users/${id}`, data);
    return response.data;
  },

  // Deactivate user
  async deactivateUser(id: string): Promise<void> {
    await api.post(`/admin/users/${id}/deactivate`);
  },

  // Activate user
  async activateUser(id: string): Promise<void> {
    await api.post(`/admin/users/${id}/activate`);
  },

  // Reset user password
  async resetPassword(id: string): Promise<{ tempPassword: string }> {
    const response = await api.post(`/admin/users/${id}/reset-password`);
    return response.data;
  },

  // Get system logs
  async getSystemLogs(params: {
    page?: number;
    limit?: number;
    type?: string;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<PaginatedResponse<{
    id: string;
    type: string;
    action: string;
    userId?: string;
    userName?: string;
    details?: string;
    createdAt: string;
  }>> {
    try {
      const response = await api.get('/admin/logs', { params });
      return response.data;
    } catch (error) {
      return getMockLogs();
    }
  },

  // Get system settings
  async getSettings(): Promise<Record<string, any>> {
    try {
      const response = await api.get('/admin/settings');
      return response.data;
    } catch (error) {
      return {
        companyName: 'SmartBooks 公司',
        fiscalYearStart: 1,
        currency: 'CNY',
        approvalFlow: 'SINGLE',
        emailNotifications: true,
      };
    }
  },

  // Update system settings
  async updateSettings(settings: Record<string, any>): Promise<void> {
    await api.patch('/admin/settings', settings);
  },

  // Get company info
  async getCompanyInfo(): Promise<{
    name: string;
    shortName: string;
    taxNumber: string;
    address: string;
    phone: string;
    email: string;
    legalPerson: string;
    bankName: string;
    bankAccount: string;
  }> {
    const response = await api.get('/admin/company');
    return response.data;
  },

  // Update company info
  async updateCompanyInfo(data: {
    name: string;
    shortName?: string;
    taxNumber?: string;
    address?: string;
    phone?: string;
    email?: string;
    legalPerson?: string;
    bankName?: string;
    bankAccount?: string;
  }): Promise<void> {
    try {
      await api.patch('/admin/company', data);
    } catch (error) {
      // Demo mode - just log
      console.log('Updating company info (demo mode):', data);
    }
  },
};

// Mock data
function getMockUsers(): PaginatedResponse<SystemUser> {
  return {
    data: [
      {
        id: '1',
        email: 'admin@example.com',
        name: '系统管理员',
        role: 'ADMIN',
        department: '信息技术部',
        phone: '13800138001',
        isActive: true,
        lastLoginAt: '2026-01-14T08:00:00Z',
        createdAt: '2025-01-01T00:00:00Z',
      },
      {
        id: '2',
        email: 'accountant@example.com',
        name: '张会计',
        role: 'ACCOUNTANT',
        department: '财务部',
        phone: '13800138002',
        isActive: true,
        lastLoginAt: '2026-01-14T09:00:00Z',
        createdAt: '2025-03-15T00:00:00Z',
      },
      {
        id: '3',
        email: 'manager@example.com',
        name: '李经理',
        role: 'MANAGER',
        department: '管理层',
        phone: '13800138003',
        isActive: true,
        lastLoginAt: '2026-01-13T18:00:00Z',
        createdAt: '2025-02-01T00:00:00Z',
      },
      {
        id: '4',
        email: 'employee1@example.com',
        name: '王员工',
        role: 'EMPLOYEE',
        department: '销售部',
        phone: '13800138004',
        isActive: true,
        lastLoginAt: '2026-01-14T10:00:00Z',
        createdAt: '2025-06-01T00:00:00Z',
      },
      {
        id: '5',
        email: 'employee2@example.com',
        name: '赵员工',
        role: 'EMPLOYEE',
        department: '技术部',
        phone: '13800138005',
        isActive: true,
        lastLoginAt: '2026-01-12T14:00:00Z',
        createdAt: '2025-08-15T00:00:00Z',
      },
      {
        id: '6',
        email: 'inactive@example.com',
        name: '已离职员工',
        role: 'EMPLOYEE',
        department: '市场部',
        isActive: false,
        createdAt: '2025-04-01T00:00:00Z',
      },
    ],
    total: 6,
    page: 1,
    limit: 20,
    totalPages: 1,
  };
}

function getMockLogs(): PaginatedResponse<{
  id: string;
  type: string;
  action: string;
  userId?: string;
  userName?: string;
  details?: string;
  createdAt: string;
}> {
  return {
    data: [
      {
        id: '1',
        type: 'AUTH',
        action: '用户登录',
        userId: '1',
        userName: '系统管理员',
        createdAt: '2026-01-14T08:00:00Z',
      },
      {
        id: '2',
        type: 'VOUCHER',
        action: '创建凭证',
        userId: '2',
        userName: '张会计',
        details: '凭证号: 记-0125',
        createdAt: '2026-01-14T09:30:00Z',
      },
      {
        id: '3',
        type: 'APPROVAL',
        action: '审批通过',
        userId: '3',
        userName: '李经理',
        details: '报销单: 北京出差费用',
        createdAt: '2026-01-14T10:00:00Z',
      },
      {
        id: '4',
        type: 'USER',
        action: '创建用户',
        userId: '1',
        userName: '系统管理员',
        details: '新用户: test@example.com',
        createdAt: '2026-01-13T15:00:00Z',
      },
    ],
    total: 4,
    page: 1,
    limit: 20,
    totalPages: 1,
  };
}
