import api from './api';

export interface DashboardStats {
  voucherCount: number;
  todayVouchers: number;
  accountCount: number;
  currentPeriod: string;
  periodId: string;
}

export interface RecentActivity {
  id: string;
  type: 'voucher_created' | 'voucher_posted' | 'voucher_updated' | 'voucher_voided';
  title: string;
  description: string;
  createdAt: string;
}

export interface QuickStats {
  totalIncome: number;
  totalExpense: number;
  netProfit: number;
}

export const dashboardService = {
  async getStats(): Promise<DashboardStats> {
    try {
      // Try to get real data from multiple endpoints
      const [vouchersRes, accountsRes, periodsRes] = await Promise.allSettled([
        api.get('/vouchers', { params: { limit: 1 } }),
        api.get('/accounts', { params: { limit: 1 } }),
        api.get('/periods/current'),
      ]);

      let voucherCount = 0;
      let accountCount = 0;
      let currentPeriod = '';
      let periodId = '';

      if (vouchersRes.status === 'fulfilled') {
        voucherCount = vouchersRes.value.data.total || vouchersRes.value.data.data?.length || 0;
      }

      if (accountsRes.status === 'fulfilled') {
        accountCount = accountsRes.value.data.total || accountsRes.value.data.data?.length || 0;
      }

      if (periodsRes.status === 'fulfilled') {
        const period = periodsRes.value.data;
        if (period) {
          periodId = period.id;
          currentPeriod = `${period.year}年${period.month}月`;
        }
      }

      // Get today's vouchers
      const today = new Date().toISOString().split('T')[0];
      let todayVouchers = 0;
      try {
        const todayRes = await api.get('/vouchers', {
          params: { startDate: today, endDate: today, limit: 100 },
        });
        todayVouchers = todayRes.data.data?.length || 0;
      } catch (e) {
        // ignore
      }

      return {
        voucherCount,
        todayVouchers,
        accountCount,
        currentPeriod: currentPeriod || formatCurrentPeriod(),
        periodId,
      };
    } catch (error) {
      console.log('Error loading dashboard stats:', error);
      // Return mock data as fallback
      return {
        voucherCount: 0,
        todayVouchers: 0,
        accountCount: 0,
        currentPeriod: formatCurrentPeriod(),
        periodId: '',
      };
    }
  },

  async getRecentActivities(): Promise<RecentActivity[]> {
    try {
      const response = await api.get('/vouchers', {
        params: { limit: 5, sort: 'createdAt:desc' },
      });

      const vouchers = response.data.data || [];
      return vouchers.map((v: any) => ({
        id: v.id,
        type: getActivityType(v.status),
        title: `${getActivityTitle(v.status)} ${v.voucherNumber}`,
        description: v.description || '',
        createdAt: v.createdAt,
      }));
    } catch (error) {
      console.log('Error loading recent activities:', error);
      return [];
    }
  },

  async getQuickStats(): Promise<QuickStats> {
    try {
      const response = await api.get('/reports/quick-stats');
      return response.data;
    } catch (error) {
      console.log('Error loading quick stats:', error);
      return {
        totalIncome: 0,
        totalExpense: 0,
        netProfit: 0,
      };
    }
  },
};

function formatCurrentPeriod(): string {
  const now = new Date();
  return `${now.getFullYear()}年${now.getMonth() + 1}月`;
}

function getActivityType(status: string): RecentActivity['type'] {
  switch (status) {
    case 'POSTED':
      return 'voucher_posted';
    case 'VOIDED':
      return 'voucher_voided';
    case 'DRAFT':
    default:
      return 'voucher_created';
  }
}

function getActivityTitle(status: string): string {
  switch (status) {
    case 'POSTED':
      return '已过账凭证';
    case 'VOIDED':
      return '已作废凭证';
    case 'DRAFT':
    default:
      return '新增凭证';
  }
}
