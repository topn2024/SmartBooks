import api from './api';

export interface TrialBalanceItem {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType: string;
  openingDebit: number;
  openingCredit: number;
  periodDebit: number;
  periodCredit: number;
  closingDebit: number;
  closingCredit: number;
}

export interface BalanceSheetItem {
  code: string;
  name: string;
  level: number;
  amount: number;
  previousAmount?: number;
}

export interface IncomeStatementItem {
  code: string;
  name: string;
  level: number;
  currentAmount: number;
  yearToDateAmount: number;
}

export interface LedgerEntry {
  date: string;
  voucherNumber: string;
  summary: string;
  debit: number;
  credit: number;
  balance: number;
  direction: 'DEBIT' | 'CREDIT';
}

export interface LedgerReport {
  accountId: string;
  accountCode: string;
  accountName: string;
  openingBalance: number;
  openingDirection: 'DEBIT' | 'CREDIT';
  entries: LedgerEntry[];
  closingBalance: number;
  closingDirection: 'DEBIT' | 'CREDIT';
}

export interface ReportQueryParams {
  periodId?: string;
  year?: number;
  month?: number;
  accountId?: string;
}

export const reportsService = {
  async getTrialBalance(params: ReportQueryParams = {}): Promise<TrialBalanceItem[]> {
    try {
      const response = await api.get('/reports/trial-balance', { params });
      return response.data;
    } catch (error) {
      console.log('Error loading trial balance:', error);
      return getMockTrialBalance();
    }
  },

  async getBalanceSheet(params: ReportQueryParams = {}): Promise<BalanceSheetItem[]> {
    try {
      const response = await api.get('/reports/balance-sheet', { params });
      return response.data;
    } catch (error) {
      console.log('Error loading balance sheet:', error);
      return getMockBalanceSheet();
    }
  },

  async getIncomeStatement(params: ReportQueryParams = {}): Promise<IncomeStatementItem[]> {
    try {
      const response = await api.get('/reports/income-statement', { params });
      return response.data;
    } catch (error) {
      console.log('Error loading income statement:', error);
      return getMockIncomeStatement();
    }
  },

  async getLedger(accountId: string, params: ReportQueryParams = {}): Promise<LedgerReport> {
    try {
      const response = await api.get(`/reports/ledger/${accountId}`, { params });
      return response.data;
    } catch (error) {
      console.log('Error loading ledger:', error);
      return getMockLedger(accountId);
    }
  },

  async getQuickStats(params: ReportQueryParams = {}): Promise<{
    totalIncome: number;
    totalExpense: number;
    netProfit: number;
  }> {
    try {
      const response = await api.get('/reports/quick-stats', { params });
      return response.data;
    } catch (error) {
      console.log('Error loading quick stats:', error);
      return {
        totalIncome: 128500,
        totalExpense: 85200,
        netProfit: 43300,
      };
    }
  },
};

// Mock data for demo/offline mode
function getMockTrialBalance(): TrialBalanceItem[] {
  return [
    {
      accountId: '1',
      accountCode: '1001',
      accountName: '库存现金',
      accountType: 'ASSET',
      openingDebit: 10000,
      openingCredit: 0,
      periodDebit: 5000,
      periodCredit: 3000,
      closingDebit: 12000,
      closingCredit: 0,
    },
    {
      accountId: '2',
      accountCode: '1002',
      accountName: '银行存款',
      accountType: 'ASSET',
      openingDebit: 500000,
      openingCredit: 0,
      periodDebit: 150000,
      periodCredit: 80000,
      closingDebit: 570000,
      closingCredit: 0,
    },
    {
      accountId: '3',
      accountCode: '1122',
      accountName: '应收账款',
      accountType: 'ASSET',
      openingDebit: 50000,
      openingCredit: 0,
      periodDebit: 30000,
      periodCredit: 20000,
      closingDebit: 60000,
      closingCredit: 0,
    },
    {
      accountId: '4',
      accountCode: '2202',
      accountName: '应付账款',
      accountType: 'LIABILITY',
      openingDebit: 0,
      openingCredit: 30000,
      periodDebit: 15000,
      periodCredit: 25000,
      closingDebit: 0,
      closingCredit: 40000,
    },
    {
      accountId: '5',
      accountCode: '5001',
      accountName: '主营业务收入',
      accountType: 'REVENUE',
      openingDebit: 0,
      openingCredit: 0,
      periodDebit: 0,
      periodCredit: 128500,
      closingDebit: 0,
      closingCredit: 128500,
    },
    {
      accountId: '6',
      accountCode: '5401',
      accountName: '主营业务成本',
      accountType: 'EXPENSE',
      openingDebit: 0,
      openingCredit: 0,
      periodDebit: 65000,
      periodCredit: 0,
      closingDebit: 65000,
      closingCredit: 0,
    },
    {
      accountId: '7',
      accountCode: '5602',
      accountName: '管理费用',
      accountType: 'EXPENSE',
      openingDebit: 0,
      openingCredit: 0,
      periodDebit: 20200,
      periodCredit: 0,
      closingDebit: 20200,
      closingCredit: 0,
    },
  ];
}

function getMockBalanceSheet(): BalanceSheetItem[] {
  return [
    { code: '1', name: '资产', level: 0, amount: 642000 },
    { code: '11', name: '流动资产', level: 1, amount: 642000 },
    { code: '1001', name: '库存现金', level: 2, amount: 12000 },
    { code: '1002', name: '银行存款', level: 2, amount: 570000 },
    { code: '1122', name: '应收账款', level: 2, amount: 60000 },
    { code: '2', name: '负债', level: 0, amount: 40000 },
    { code: '21', name: '流动负债', level: 1, amount: 40000 },
    { code: '2202', name: '应付账款', level: 2, amount: 40000 },
    { code: '3', name: '所有者权益', level: 0, amount: 602000 },
    { code: '4001', name: '实收资本', level: 1, amount: 500000 },
    { code: '4104', name: '本年利润', level: 1, amount: 102000 },
  ];
}

function getMockIncomeStatement(): IncomeStatementItem[] {
  return [
    { code: '1', name: '营业收入', level: 0, currentAmount: 128500, yearToDateAmount: 128500 },
    { code: '5001', name: '主营业务收入', level: 1, currentAmount: 128500, yearToDateAmount: 128500 },
    { code: '2', name: '营业成本', level: 0, currentAmount: 65000, yearToDateAmount: 65000 },
    { code: '5401', name: '主营业务成本', level: 1, currentAmount: 65000, yearToDateAmount: 65000 },
    { code: '3', name: '营业毛利', level: 0, currentAmount: 63500, yearToDateAmount: 63500 },
    { code: '4', name: '期间费用', level: 0, currentAmount: 20200, yearToDateAmount: 20200 },
    { code: '5602', name: '管理费用', level: 1, currentAmount: 20200, yearToDateAmount: 20200 },
    { code: '5', name: '营业利润', level: 0, currentAmount: 43300, yearToDateAmount: 43300 },
    { code: '6', name: '净利润', level: 0, currentAmount: 43300, yearToDateAmount: 43300 },
  ];
}

function getMockLedger(accountId: string): LedgerReport {
  return {
    accountId,
    accountCode: '1002',
    accountName: '银行存款',
    openingBalance: 500000,
    openingDirection: 'DEBIT',
    entries: [
      {
        date: '2026-01-05',
        voucherNumber: '记-0001',
        summary: '收到客户货款',
        debit: 50000,
        credit: 0,
        balance: 550000,
        direction: 'DEBIT',
      },
      {
        date: '2026-01-08',
        voucherNumber: '记-0002',
        summary: '支付供应商货款',
        debit: 0,
        credit: 30000,
        balance: 520000,
        direction: 'DEBIT',
      },
      {
        date: '2026-01-10',
        voucherNumber: '记-0003',
        summary: '收到销售收入',
        debit: 80000,
        credit: 0,
        balance: 600000,
        direction: 'DEBIT',
      },
      {
        date: '2026-01-12',
        voucherNumber: '记-0004',
        summary: '支付员工工资',
        debit: 0,
        credit: 25000,
        balance: 575000,
        direction: 'DEBIT',
      },
      {
        date: '2026-01-14',
        voucherNumber: '记-0005',
        summary: '支付办公费用',
        debit: 0,
        credit: 5000,
        balance: 570000,
        direction: 'DEBIT',
      },
    ],
    closingBalance: 570000,
    closingDirection: 'DEBIT',
  };
}
