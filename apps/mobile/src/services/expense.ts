import api from './api';
import {
  ExpenseReport,
  ExpenseStatus,
  CreateExpenseReportDto,
  PaginatedResponse,
} from '../types';

export interface ExpenseQueryParams {
  page?: number;
  limit?: number;
  status?: ExpenseStatus;
  startDate?: string;
  endDate?: string;
}

export const expenseService = {
  // Get my expense reports (for employees)
  async getMyExpenses(params: ExpenseQueryParams = {}): Promise<PaginatedResponse<ExpenseReport>> {
    try {
      const response = await api.get('/expenses/my', { params });
      return response.data;
    } catch (error) {
      console.log('Error loading expenses:', error);
      return getMockExpenses();
    }
  },

  // Get single expense report
  async getExpense(id: string): Promise<ExpenseReport> {
    try {
      const response = await api.get(`/expenses/${id}`);
      return response.data;
    } catch (error) {
      console.log('Error loading expense:', error);
      return getMockExpenseDetail(id);
    }
  },

  // Create expense report
  async createExpense(data: CreateExpenseReportDto): Promise<ExpenseReport> {
    const response = await api.post('/expenses', data);
    return response.data;
  },

  // Update expense report (only for drafts)
  async updateExpense(id: string, data: Partial<CreateExpenseReportDto>): Promise<ExpenseReport> {
    const response = await api.patch(`/expenses/${id}`, data);
    return response.data;
  },

  // Submit expense report for approval
  async submitExpense(id: string): Promise<ExpenseReport> {
    const response = await api.post(`/expenses/${id}/submit`);
    return response.data;
  },

  // Cancel expense report
  async cancelExpense(id: string): Promise<void> {
    await api.post(`/expenses/${id}/cancel`);
  },

  // Delete draft expense
  async deleteExpense(id: string): Promise<void> {
    await api.delete(`/expenses/${id}`);
  },

  // Get expense statistics for employee
  async getMyStats(): Promise<{
    draft: number;
    pending: number;
    approved: number;
    rejected: number;
    totalAmount: number;
  }> {
    try {
      const response = await api.get('/expenses/my/stats');
      return response.data;
    } catch (error) {
      return {
        draft: 2,
        pending: 3,
        approved: 15,
        rejected: 1,
        totalAmount: 12500,
      };
    }
  },
};

// Mock data for demo
function getMockExpenses(): PaginatedResponse<ExpenseReport> {
  return {
    data: [
      {
        id: '1',
        companyId: 'demo',
        employeeId: 'user1',
        employeeName: '张三',
        department: '技术部',
        title: '北京出差报销',
        description: '客户拜访出差',
        totalAmount: 3580,
        status: 'PENDING',
        items: [
          { id: '1', category: 'TRAVEL', description: '机票', amount: 1200, date: '2026-01-10' },
          { id: '2', category: 'TRAVEL', description: '酒店住宿', amount: 1580, date: '2026-01-10' },
          { id: '3', category: 'TRANSPORT', description: '打车费', amount: 300, date: '2026-01-10' },
          { id: '4', category: 'MEAL', description: '餐饮', amount: 500, date: '2026-01-11' },
        ],
        attachments: [],
        submittedAt: '2026-01-12T10:00:00Z',
        createdAt: '2026-01-10T08:00:00Z',
      },
      {
        id: '2',
        companyId: 'demo',
        employeeId: 'user1',
        employeeName: '张三',
        department: '技术部',
        title: '办公用品采购',
        totalAmount: 560,
        status: 'APPROVED',
        items: [
          { id: '1', category: 'OFFICE', description: '打印纸', amount: 200, date: '2026-01-08' },
          { id: '2', category: 'OFFICE', description: '文具', amount: 360, date: '2026-01-08' },
        ],
        attachments: [],
        submittedAt: '2026-01-08T14:00:00Z',
        approvedAt: '2026-01-09T09:30:00Z',
        approverName: '李总',
        createdAt: '2026-01-08T13:00:00Z',
      },
      {
        id: '3',
        companyId: 'demo',
        employeeId: 'user1',
        employeeName: '张三',
        department: '技术部',
        title: '客户招待',
        totalAmount: 1200,
        status: 'PAID',
        items: [
          { id: '1', category: 'ENTERTAINMENT', description: '客户晚餐', amount: 1200, date: '2026-01-05' },
        ],
        attachments: [],
        submittedAt: '2026-01-06T10:00:00Z',
        approvedAt: '2026-01-06T14:00:00Z',
        paidAt: '2026-01-08T10:00:00Z',
        createdAt: '2026-01-05T20:00:00Z',
      },
      {
        id: '4',
        companyId: 'demo',
        employeeId: 'user1',
        employeeName: '张三',
        department: '技术部',
        title: '通讯费报销',
        totalAmount: 200,
        status: 'DRAFT',
        items: [
          { id: '1', category: 'COMMUNICATION', description: '1月话费', amount: 200, date: '2026-01-14' },
        ],
        attachments: [],
        createdAt: '2026-01-14T08:00:00Z',
      },
    ],
    total: 4,
    page: 1,
    limit: 20,
    totalPages: 1,
  };
}

function getMockExpenseDetail(id: string): ExpenseReport {
  return {
    id,
    companyId: 'demo',
    employeeId: 'user1',
    employeeName: '张三',
    department: '技术部',
    title: '北京出差报销',
    description: '客户拜访出差相关费用',
    totalAmount: 3580,
    status: 'PENDING',
    items: [
      { id: '1', category: 'TRAVEL', description: '往返机票', amount: 1200, date: '2026-01-10' },
      { id: '2', category: 'TRAVEL', description: '酒店住宿2晚', amount: 1580, date: '2026-01-10' },
      { id: '3', category: 'TRANSPORT', description: '机场往返打车', amount: 300, date: '2026-01-10' },
      { id: '4', category: 'MEAL', description: '工作餐饮', amount: 500, date: '2026-01-11' },
    ],
    attachments: [],
    submittedAt: '2026-01-12T10:00:00Z',
    createdAt: '2026-01-10T08:00:00Z',
  };
}
