import api from './api';
import { ExpenseReport, ApprovalItem, PaginatedResponse } from '../types';

export interface ApprovalQueryParams {
  page?: number;
  limit?: number;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  type?: string;
}

export const approvalService = {
  // Get pending approvals for manager
  async getPendingApprovals(params: ApprovalQueryParams = {}): Promise<PaginatedResponse<ExpenseReport>> {
    try {
      const response = await api.get('/approvals/pending', { params });
      return response.data;
    } catch (error) {
      console.log('Error loading pending approvals:', error);
      return getMockPendingApprovals();
    }
  },

  // Get approved items
  async getApprovedItems(params: ApprovalQueryParams = {}): Promise<PaginatedResponse<ExpenseReport>> {
    try {
      const response = await api.get('/approvals/approved', { params });
      return response.data;
    } catch (error) {
      console.log('Error loading approved items:', error);
      return getMockApprovedItems();
    }
  },

  // Approve expense
  async approveExpense(id: string, comment?: string): Promise<ExpenseReport> {
    const response = await api.post(`/expenses/${id}/approve`, { comment });
    return response.data;
  },

  // Reject expense
  async rejectExpense(id: string, reason: string): Promise<ExpenseReport> {
    const response = await api.post(`/expenses/${id}/reject`, { reason });
    return response.data;
  },

  // Get approval statistics
  async getApprovalStats(): Promise<{
    pending: number;
    approvedToday: number;
    rejectedToday: number;
    totalThisMonth: number;
  }> {
    try {
      const response = await api.get('/approvals/stats');
      return response.data;
    } catch (error) {
      return {
        pending: 5,
        approvedToday: 3,
        rejectedToday: 0,
        totalThisMonth: 28,
      };
    }
  },

  // Get team expense summary for manager dashboard
  async getTeamExpenseSummary(): Promise<{
    totalAmount: number;
    byCategory: { category: string; amount: number }[];
    byDepartment: { department: string; amount: number }[];
    trend: { month: string; amount: number }[];
  }> {
    try {
      const response = await api.get('/approvals/team-summary');
      return response.data;
    } catch (error) {
      return {
        totalAmount: 45680,
        byCategory: [
          { category: '差旅费', amount: 18500 },
          { category: '餐饮费', amount: 8200 },
          { category: '交通费', amount: 6500 },
          { category: '办公用品', amount: 5800 },
          { category: '业务招待', amount: 4500 },
          { category: '其他', amount: 2180 },
        ],
        byDepartment: [
          { department: '销售部', amount: 18000 },
          { department: '技术部', amount: 12500 },
          { department: '市场部', amount: 9800 },
          { department: '行政部', amount: 5380 },
        ],
        trend: [
          { month: '2025-10', amount: 38500 },
          { month: '2025-11', amount: 42300 },
          { month: '2025-12', amount: 51200 },
          { month: '2026-01', amount: 45680 },
        ],
      };
    }
  },
};

// Mock data
function getMockPendingApprovals(): PaginatedResponse<ExpenseReport> {
  return {
    data: [
      {
        id: '10',
        companyId: 'demo',
        employeeId: 'user2',
        employeeName: '李四',
        department: '销售部',
        title: '上海出差费用',
        totalAmount: 4280,
        status: 'PENDING',
        items: [
          { id: '1', category: 'TRAVEL', description: '高铁票', amount: 1100, date: '2026-01-11' },
          { id: '2', category: 'TRAVEL', description: '酒店', amount: 2380, date: '2026-01-11' },
          { id: '3', category: 'MEAL', description: '餐饮', amount: 800, date: '2026-01-12' },
        ],
        attachments: [],
        submittedAt: '2026-01-13T09:00:00Z',
        createdAt: '2026-01-11T08:00:00Z',
      },
      {
        id: '11',
        companyId: 'demo',
        employeeId: 'user3',
        employeeName: '王五',
        department: '技术部',
        title: '设备采购',
        totalAmount: 2800,
        status: 'PENDING',
        items: [
          { id: '1', category: 'OFFICE', description: '键盘鼠标', amount: 800, date: '2026-01-12' },
          { id: '2', category: 'OFFICE', description: '显示器', amount: 2000, date: '2026-01-12' },
        ],
        attachments: [],
        submittedAt: '2026-01-12T15:00:00Z',
        createdAt: '2026-01-12T14:00:00Z',
      },
      {
        id: '12',
        companyId: 'demo',
        employeeId: 'user4',
        employeeName: '赵六',
        department: '市场部',
        title: '客户活动费用',
        totalAmount: 5600,
        status: 'PENDING',
        items: [
          { id: '1', category: 'ENTERTAINMENT', description: '活动场地', amount: 3000, date: '2026-01-10' },
          { id: '2', category: 'ENTERTAINMENT', description: '餐饮服务', amount: 2600, date: '2026-01-10' },
        ],
        attachments: [],
        submittedAt: '2026-01-11T10:00:00Z',
        createdAt: '2026-01-10T16:00:00Z',
      },
    ],
    total: 3,
    page: 1,
    limit: 20,
    totalPages: 1,
  };
}

function getMockApprovedItems(): PaginatedResponse<ExpenseReport> {
  return {
    data: [
      {
        id: '20',
        companyId: 'demo',
        employeeId: 'user2',
        employeeName: '李四',
        department: '销售部',
        title: '深圳出差',
        totalAmount: 3500,
        status: 'APPROVED',
        items: [],
        attachments: [],
        submittedAt: '2026-01-08T09:00:00Z',
        approvedAt: '2026-01-09T10:00:00Z',
        approverName: '管理者',
        createdAt: '2026-01-06T08:00:00Z',
      },
      {
        id: '21',
        companyId: 'demo',
        employeeId: 'user3',
        employeeName: '王五',
        department: '技术部',
        title: '软件订阅费',
        totalAmount: 1200,
        status: 'APPROVED',
        items: [],
        attachments: [],
        submittedAt: '2026-01-05T14:00:00Z',
        approvedAt: '2026-01-06T09:00:00Z',
        approverName: '管理者',
        createdAt: '2026-01-05T13:00:00Z',
      },
    ],
    total: 2,
    page: 1,
    limit: 20,
    totalPages: 1,
  };
}
