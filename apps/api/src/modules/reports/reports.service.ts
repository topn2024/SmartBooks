import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '@/core/prisma/prisma.service';
import { AccountType, BalanceDirection } from '@prisma/client';
import { Decimal } from '@prisma/client/runtime/library';

export interface TrialBalanceItem {
  accountId: string;
  accountCode: string;
  accountName: string;
  accountType: AccountType;
  level: number;
  openingDebit: number;
  openingCredit: number;
  periodDebit: number;
  periodCredit: number;
  closingDebit: number;
  closingCredit: number;
}

export interface TrialBalanceReport {
  items: TrialBalanceItem[];
  totals: {
    openingDebit: number;
    openingCredit: number;
    periodDebit: number;
    periodCredit: number;
    closingDebit: number;
    closingCredit: number;
  };
  isBalanced: boolean;
}

export interface BalanceSheetItem {
  code: string;
  name: string;
  level: number;
  currentPeriod: number;
  previousPeriod: number;
  isTotal?: boolean;
}

export interface BalanceSheetReport {
  reportDate: string;
  companyName: string;
  currency: string;
  assets: BalanceSheetItem[];
  liabilitiesAndEquity: BalanceSheetItem[];
  totalAssets: number;
  totalLiabilitiesAndEquity: number;
  isBalanced: boolean;
}

export interface IncomeStatementItem {
  code: string;
  name: string;
  level: number;
  currentPeriod: number;
  yearToDate: number;
  isTotal?: boolean;
}

export interface IncomeStatementReport {
  periodStart: string;
  periodEnd: string;
  companyName: string;
  currency: string;
  items: IncomeStatementItem[];
  netProfit: number;
}

export interface LedgerEntry {
  date: Date;
  voucherNumber: string;
  summary: string;
  debit: number;
  credit: number;
  balance: number;
  direction: 'debit' | 'credit' | 'flat';
}

export interface LedgerReport {
  accountCode: string;
  accountName: string;
  accountType: AccountType;
  balanceDirection: BalanceDirection;
  entries: LedgerEntry[];
  openingBalance: number;
  closingBalance: number;
  totalDebit: number;
  totalCredit: number;
}

export interface ReportQueryDto {
  year: number;
  month: number;
  periodId?: string;
  includeSubAccounts?: boolean;
  level?: number;
}

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Generate Trial Balance (Trial Balance / Ke Mu Yu E Biao)
   * Chinese: Trial Balance
   */
  async generateTrialBalance(
    companyId: string,
    query: ReportQueryDto,
  ): Promise<TrialBalanceReport> {
    const { year, month } = query;
    const level = query.level || 1; // Default to level 1 accounts

    // Get all accounts
    const accounts = await this.prisma.account.findMany({
      where: {
        companyId,
        isActive: true,
        level: query.includeSubAccounts ? undefined : { lte: level },
      },
      orderBy: { code: 'asc' },
    });

    // Get period
    const period = await this.prisma.period.findFirst({
      where: { companyId, year, month },
    });

    if (!period) {
      throw new BadRequestException(`${year}年${month}月期间不存在`);
    }

    // Calculate balances for each account
    const items: TrialBalanceItem[] = [];

    for (const account of accounts) {
      // Get voucher entries for this period
      const periodEntries = await this.prisma.voucherEntry.findMany({
        where: {
          accountId: account.id,
          voucher: {
            companyId,
            periodId: period.id,
            status: 'POSTED',
          },
        },
      });

      // Get previous period entries for opening balance
      const previousEntries = await this.prisma.voucherEntry.findMany({
        where: {
          accountId: account.id,
          voucher: {
            companyId,
            status: 'POSTED',
            period: {
              OR: [
                { year: { lt: year } },
                { year, month: { lt: month } },
              ],
            },
          },
        },
      });

      // Calculate period totals
      const periodDebit = periodEntries.reduce(
        (sum, e) => sum + (e.debitAmount?.toNumber() || 0),
        0,
      );
      const periodCredit = periodEntries.reduce(
        (sum, e) => sum + (e.creditAmount?.toNumber() || 0),
        0,
      );

      // Calculate opening balance from initial balance + previous entries
      const previousDebit = previousEntries.reduce(
        (sum, e) => sum + (e.debitAmount?.toNumber() || 0),
        0,
      );
      const previousCredit = previousEntries.reduce(
        (sum, e) => sum + (e.creditAmount?.toNumber() || 0),
        0,
      );

      const initialBalance = account.initialBalance?.toNumber() || 0;

      // Determine opening balance based on balance direction
      let openingBalance: number;
      if (account.balanceDirection === 'DEBIT') {
        openingBalance = initialBalance + previousDebit - previousCredit;
      } else {
        openingBalance = initialBalance + previousCredit - previousDebit;
      }

      // Calculate closing balance
      let closingBalance: number;
      if (account.balanceDirection === 'DEBIT') {
        closingBalance = openingBalance + periodDebit - periodCredit;
      } else {
        closingBalance = openingBalance + periodCredit - periodDebit;
      }

      // Format for trial balance display
      const openingDebit =
        account.balanceDirection === 'DEBIT' && openingBalance > 0
          ? openingBalance
          : account.balanceDirection === 'CREDIT' && openingBalance < 0
            ? Math.abs(openingBalance)
            : 0;

      const openingCredit =
        account.balanceDirection === 'CREDIT' && openingBalance > 0
          ? openingBalance
          : account.balanceDirection === 'DEBIT' && openingBalance < 0
            ? Math.abs(openingBalance)
            : 0;

      const closingDebit =
        account.balanceDirection === 'DEBIT' && closingBalance > 0
          ? closingBalance
          : account.balanceDirection === 'CREDIT' && closingBalance < 0
            ? Math.abs(closingBalance)
            : 0;

      const closingCredit =
        account.balanceDirection === 'CREDIT' && closingBalance > 0
          ? closingBalance
          : account.balanceDirection === 'DEBIT' && closingBalance < 0
            ? Math.abs(closingBalance)
            : 0;

      // Only include accounts with activity or balance
      if (
        openingDebit !== 0 ||
        openingCredit !== 0 ||
        periodDebit !== 0 ||
        periodCredit !== 0 ||
        closingDebit !== 0 ||
        closingCredit !== 0
      ) {
        items.push({
          accountId: account.id,
          accountCode: account.code,
          accountName: account.name,
          accountType: account.type,
          level: account.level,
          openingDebit: this.round(openingDebit),
          openingCredit: this.round(openingCredit),
          periodDebit: this.round(periodDebit),
          periodCredit: this.round(periodCredit),
          closingDebit: this.round(closingDebit),
          closingCredit: this.round(closingCredit),
        });
      }
    }

    // Calculate totals
    const totals = items.reduce(
      (acc, item) => ({
        openingDebit: acc.openingDebit + item.openingDebit,
        openingCredit: acc.openingCredit + item.openingCredit,
        periodDebit: acc.periodDebit + item.periodDebit,
        periodCredit: acc.periodCredit + item.periodCredit,
        closingDebit: acc.closingDebit + item.closingDebit,
        closingCredit: acc.closingCredit + item.closingCredit,
      }),
      {
        openingDebit: 0,
        openingCredit: 0,
        periodDebit: 0,
        periodCredit: 0,
        closingDebit: 0,
        closingCredit: 0,
      },
    );

    // Check if balanced
    const isBalanced =
      Math.abs(totals.openingDebit - totals.openingCredit) < 0.01 &&
      Math.abs(totals.periodDebit - totals.periodCredit) < 0.01 &&
      Math.abs(totals.closingDebit - totals.closingCredit) < 0.01;

    return {
      items,
      totals: {
        openingDebit: this.round(totals.openingDebit),
        openingCredit: this.round(totals.openingCredit),
        periodDebit: this.round(totals.periodDebit),
        periodCredit: this.round(totals.periodCredit),
        closingDebit: this.round(totals.closingDebit),
        closingCredit: this.round(totals.closingCredit),
      },
      isBalanced,
    };
  }

  /**
   * Generate Balance Sheet (Balance Sheet / Zi Chan Fu Zhai Biao)
   * Chinese: Balance Sheet
   */
  async generateBalanceSheet(
    companyId: string,
    query: ReportQueryDto,
  ): Promise<BalanceSheetReport> {
    const { year, month } = query;

    // Get company info
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new BadRequestException('公司不存在');
    }

    // Get period
    const period = await this.prisma.period.findFirst({
      where: { companyId, year, month },
    });

    if (!period) {
      throw new BadRequestException(`${year}年${month}月期间不存在`);
    }

    // Calculate balances for all accounts up to this period
    const accountBalances = await this.calculateAccountBalances(
      companyId,
      year,
      month,
    );

    // Build assets section
    const assets: BalanceSheetItem[] = [];
    let totalAssets = 0;

    // Current assets (Code starts with 1)
    const currentAssetItems = await this.getBalanceSheetSection(
      companyId,
      ['ASSET'],
      ['CURRENT_ASSET'],
      accountBalances,
    );
    assets.push(
      { code: '', name: 'Flow Assets:', level: 0, currentPeriod: 0, previousPeriod: 0 },
      ...currentAssetItems,
    );
    const currentAssetsTotal = currentAssetItems.reduce((sum, item) => sum + item.currentPeriod, 0);
    assets.push({
      code: '',
      name: 'Total Flow Assets',
      level: 0,
      currentPeriod: currentAssetsTotal,
      previousPeriod: 0,
      isTotal: true,
    });

    // Non-current assets
    const nonCurrentAssetItems = await this.getBalanceSheetSection(
      companyId,
      ['ASSET'],
      ['NON_CURRENT_ASSET'],
      accountBalances,
    );
    assets.push(
      { code: '', name: 'Non-Flow Assets:', level: 0, currentPeriod: 0, previousPeriod: 0 },
      ...nonCurrentAssetItems,
    );
    const nonCurrentAssetsTotal = nonCurrentAssetItems.reduce(
      (sum, item) => sum + item.currentPeriod,
      0,
    );
    assets.push({
      code: '',
      name: 'Total Non-Flow Assets',
      level: 0,
      currentPeriod: nonCurrentAssetsTotal,
      previousPeriod: 0,
      isTotal: true,
    });

    totalAssets = currentAssetsTotal + nonCurrentAssetsTotal;
    assets.push({
      code: '',
      name: 'Total Assets',
      level: 0,
      currentPeriod: totalAssets,
      previousPeriod: 0,
      isTotal: true,
    });

    // Build liabilities and equity section
    const liabilitiesAndEquity: BalanceSheetItem[] = [];
    let totalLiabilitiesAndEquity = 0;

    // Current liabilities
    const currentLiabilityItems = await this.getBalanceSheetSection(
      companyId,
      ['LIABILITY'],
      ['CURRENT_LIABILITY'],
      accountBalances,
    );
    liabilitiesAndEquity.push(
      { code: '', name: 'Flow Liabilities:', level: 0, currentPeriod: 0, previousPeriod: 0 },
      ...currentLiabilityItems,
    );
    const currentLiabilitiesTotal = currentLiabilityItems.reduce(
      (sum, item) => sum + item.currentPeriod,
      0,
    );
    liabilitiesAndEquity.push({
      code: '',
      name: 'Total Flow Liabilities',
      level: 0,
      currentPeriod: currentLiabilitiesTotal,
      previousPeriod: 0,
      isTotal: true,
    });

    // Non-current liabilities
    const nonCurrentLiabilityItems = await this.getBalanceSheetSection(
      companyId,
      ['LIABILITY'],
      ['NON_CURRENT_LIABILITY'],
      accountBalances,
    );
    liabilitiesAndEquity.push(
      { code: '', name: 'Non-Flow Liabilities:', level: 0, currentPeriod: 0, previousPeriod: 0 },
      ...nonCurrentLiabilityItems,
    );
    const nonCurrentLiabilitiesTotal = nonCurrentLiabilityItems.reduce(
      (sum, item) => sum + item.currentPeriod,
      0,
    );
    liabilitiesAndEquity.push({
      code: '',
      name: 'Total Non-Flow Liabilities',
      level: 0,
      currentPeriod: nonCurrentLiabilitiesTotal,
      previousPeriod: 0,
      isTotal: true,
    });

    const totalLiabilities = currentLiabilitiesTotal + nonCurrentLiabilitiesTotal;
    liabilitiesAndEquity.push({
      code: '',
      name: 'Total Liabilities',
      level: 0,
      currentPeriod: totalLiabilities,
      previousPeriod: 0,
      isTotal: true,
    });

    // Equity
    const equityItems = await this.getBalanceSheetSection(
      companyId,
      ['EQUITY'],
      ['OWNERS_EQUITY'],
      accountBalances,
    );
    liabilitiesAndEquity.push(
      { code: '', name: 'Owners Equity:', level: 0, currentPeriod: 0, previousPeriod: 0 },
      ...equityItems,
    );
    const totalEquity = equityItems.reduce((sum, item) => sum + item.currentPeriod, 0);
    liabilitiesAndEquity.push({
      code: '',
      name: 'Total Owners Equity',
      level: 0,
      currentPeriod: totalEquity,
      previousPeriod: 0,
      isTotal: true,
    });

    totalLiabilitiesAndEquity = totalLiabilities + totalEquity;
    liabilitiesAndEquity.push({
      code: '',
      name: 'Total Liabilities And Owners Equity',
      level: 0,
      currentPeriod: totalLiabilitiesAndEquity,
      previousPeriod: 0,
      isTotal: true,
    });

    const reportDate = new Date(year, month - 1, new Date(year, month, 0).getDate());

    return {
      reportDate: reportDate.toISOString().split('T')[0],
      companyName: company.name,
      currency: company.baseCurrency || 'CNY',
      assets,
      liabilitiesAndEquity,
      totalAssets: this.round(totalAssets),
      totalLiabilitiesAndEquity: this.round(totalLiabilitiesAndEquity),
      isBalanced: Math.abs(totalAssets - totalLiabilitiesAndEquity) < 0.01,
    };
  }

  /**
   * Generate Income Statement (Income Statement / Li Run Biao)
   * Chinese: Income Statement
   */
  async generateIncomeStatement(
    companyId: string,
    query: ReportQueryDto,
  ): Promise<IncomeStatementReport> {
    const { year, month } = query;

    // Get company info
    const company = await this.prisma.company.findUnique({
      where: { id: companyId },
    });

    if (!company) {
      throw new BadRequestException('公司不存在');
    }

    // Get period
    const period = await this.prisma.period.findFirst({
      where: { companyId, year, month },
    });

    if (!period) {
      throw new BadRequestException(`${year}年${month}月期间不存在`);
    }

    const items: IncomeStatementItem[] = [];

    // Revenue accounts (REVENUE type, code starts with 6001-6099)
    const revenueData = await this.getIncomeStatementSection(
      companyId,
      year,
      month,
      'REVENUE',
    );
    items.push({ code: '一', name: 'Business Revenue', level: 0, currentPeriod: 0, yearToDate: 0 });
    items.push(...revenueData.items);
    const totalRevenue = revenueData.total;
    items.push({
      code: '',
      name: 'Total Business Revenue',
      level: 0,
      currentPeriod: this.round(revenueData.periodTotal),
      yearToDate: this.round(totalRevenue),
      isTotal: true,
    });

    // Cost of sales (COST type)
    const costData = await this.getIncomeStatementSection(
      companyId,
      year,
      month,
      'COST',
    );
    items.push({ code: '二', name: 'Business Cost', level: 0, currentPeriod: 0, yearToDate: 0 });
    items.push(...costData.items);
    const totalCost = costData.total;
    items.push({
      code: '',
      name: 'Total Business Cost',
      level: 0,
      currentPeriod: this.round(costData.periodTotal),
      yearToDate: this.round(totalCost),
      isTotal: true,
    });

    // Gross profit
    const grossProfit = totalRevenue - totalCost;
    items.push({
      code: '三',
      name: 'Business Gross Profit',
      level: 0,
      currentPeriod: this.round(revenueData.periodTotal - costData.periodTotal),
      yearToDate: this.round(grossProfit),
      isTotal: true,
    });

    // Expenses (EXPENSE type)
    const expenseData = await this.getIncomeStatementSection(
      companyId,
      year,
      month,
      'EXPENSE',
    );
    items.push({ code: '四', name: 'Period Expense', level: 0, currentPeriod: 0, yearToDate: 0 });
    items.push(...expenseData.items);
    const totalExpenses = expenseData.total;
    items.push({
      code: '',
      name: 'Total Period Expense',
      level: 0,
      currentPeriod: this.round(expenseData.periodTotal),
      yearToDate: this.round(totalExpenses),
      isTotal: true,
    });

    // Operating profit
    const operatingProfit = grossProfit - totalExpenses;
    items.push({
      code: '五',
      name: 'Operating Profit',
      level: 0,
      currentPeriod: this.round(
        revenueData.periodTotal - costData.periodTotal - expenseData.periodTotal,
      ),
      yearToDate: this.round(operatingProfit),
      isTotal: true,
    });

    // Net profit (simplified - actual should include taxes, non-operating items)
    const netProfit = operatingProfit;
    items.push({
      code: '六',
      name: 'Net Profit',
      level: 0,
      currentPeriod: this.round(
        revenueData.periodTotal - costData.periodTotal - expenseData.periodTotal,
      ),
      yearToDate: this.round(netProfit),
      isTotal: true,
    });

    return {
      periodStart: `${year}-${String(month).padStart(2, '0')}-01`,
      periodEnd: new Date(year, month, 0).toISOString().split('T')[0],
      companyName: company.name,
      currency: company.baseCurrency || 'CNY',
      items,
      netProfit: this.round(netProfit),
    };
  }

  /**
   * Generate General Ledger for a specific account (Ming Xi Zhang)
   */
  async generateLedger(
    companyId: string,
    accountId: string,
    query: ReportQueryDto,
  ): Promise<LedgerReport> {
    const { year, month } = query;

    // Get account info
    const account = await this.prisma.account.findFirst({
      where: { id: accountId, companyId },
    });

    if (!account) {
      throw new BadRequestException('科目不存在');
    }

    // Get period
    const period = await this.prisma.period.findFirst({
      where: { companyId, year, month },
    });

    if (!period) {
      throw new BadRequestException(`${year}年${month}月期间不存在`);
    }

    // Calculate opening balance
    const previousEntries = await this.prisma.voucherEntry.findMany({
      where: {
        accountId,
        voucher: {
          companyId,
          status: 'POSTED',
          period: {
            OR: [{ year: { lt: year } }, { year, month: { lt: month } }],
          },
        },
      },
    });

    const previousDebit = previousEntries.reduce(
      (sum, e) => sum + (e.debitAmount?.toNumber() || 0),
      0,
    );
    const previousCredit = previousEntries.reduce(
      (sum, e) => sum + (e.creditAmount?.toNumber() || 0),
      0,
    );

    const initialBalance = account.initialBalance?.toNumber() || 0;
    let openingBalance: number;
    if (account.balanceDirection === 'DEBIT') {
      openingBalance = initialBalance + previousDebit - previousCredit;
    } else {
      openingBalance = initialBalance + previousCredit - previousDebit;
    }

    // Get current period entries
    const currentEntries = await this.prisma.voucherEntry.findMany({
      where: {
        accountId,
        voucher: {
          companyId,
          periodId: period.id,
          status: 'POSTED',
        },
      },
      include: {
        voucher: {
          select: {
            voucherDate: true,
            voucherNumber: true,
          },
        },
      },
      orderBy: {
        voucher: {
          voucherDate: 'asc',
        },
      },
    });

    // Build ledger entries
    let runningBalance = openingBalance;
    let totalDebit = 0;
    let totalCredit = 0;

    const entries: LedgerEntry[] = [
      {
        date: new Date(year, month - 1, 1),
        voucherNumber: '',
        summary: 'Opening Balance',
        debit: 0,
        credit: 0,
        balance: this.round(openingBalance),
        direction:
          openingBalance > 0
            ? account.balanceDirection === 'DEBIT'
              ? 'debit'
              : 'credit'
            : openingBalance < 0
              ? account.balanceDirection === 'DEBIT'
                ? 'credit'
                : 'debit'
              : 'flat',
      },
    ];

    for (const entry of currentEntries) {
      const debit = entry.debitAmount?.toNumber() || 0;
      const credit = entry.creditAmount?.toNumber() || 0;

      totalDebit += debit;
      totalCredit += credit;

      if (account.balanceDirection === 'DEBIT') {
        runningBalance += debit - credit;
      } else {
        runningBalance += credit - debit;
      }

      entries.push({
        date: entry.voucher.voucherDate,
        voucherNumber: entry.voucher.voucherNumber,
        summary: entry.summary || '',
        debit: this.round(debit),
        credit: this.round(credit),
        balance: this.round(Math.abs(runningBalance)),
        direction:
          runningBalance > 0
            ? account.balanceDirection === 'DEBIT'
              ? 'debit'
              : 'credit'
            : runningBalance < 0
              ? account.balanceDirection === 'DEBIT'
                ? 'credit'
                : 'debit'
              : 'flat',
      });
    }

    // Add period totals row
    entries.push({
      date: new Date(year, month, 0),
      voucherNumber: '',
      summary: 'Period Total',
      debit: this.round(totalDebit),
      credit: this.round(totalCredit),
      balance: this.round(Math.abs(runningBalance)),
      direction:
        runningBalance > 0
          ? account.balanceDirection === 'DEBIT'
            ? 'debit'
            : 'credit'
          : runningBalance < 0
            ? account.balanceDirection === 'DEBIT'
              ? 'credit'
              : 'debit'
            : 'flat',
    });

    return {
      accountCode: account.code,
      accountName: account.name,
      accountType: account.type,
      balanceDirection: account.balanceDirection,
      entries,
      openingBalance: this.round(openingBalance),
      closingBalance: this.round(runningBalance),
      totalDebit: this.round(totalDebit),
      totalCredit: this.round(totalCredit),
    };
  }

  // Private helper methods

  private async calculateAccountBalances(
    companyId: string,
    year: number,
    month: number,
  ): Promise<Map<string, number>> {
    const balances = new Map<string, number>();

    const accounts = await this.prisma.account.findMany({
      where: { companyId, isActive: true },
    });

    for (const account of accounts) {
      const entries = await this.prisma.voucherEntry.findMany({
        where: {
          accountId: account.id,
          voucher: {
            companyId,
            status: 'POSTED',
            period: {
              OR: [{ year: { lt: year } }, { year, month: { lte: month } }],
            },
          },
        },
      });

      const totalDebit = entries.reduce((sum, e) => sum + (e.debitAmount?.toNumber() || 0), 0);
      const totalCredit = entries.reduce((sum, e) => sum + (e.creditAmount?.toNumber() || 0), 0);
      const initialBalance = account.initialBalance?.toNumber() || 0;

      let balance: number;
      if (account.balanceDirection === 'DEBIT') {
        balance = initialBalance + totalDebit - totalCredit;
      } else {
        balance = initialBalance + totalCredit - totalDebit;
      }

      balances.set(account.id, balance);
    }

    return balances;
  }

  private async getBalanceSheetSection(
    companyId: string,
    types: AccountType[],
    categories: string[],
    balances: Map<string, number>,
  ): Promise<BalanceSheetItem[]> {
    const accounts = await this.prisma.account.findMany({
      where: {
        companyId,
        isActive: true,
        type: { in: types },
        category: { in: categories as any },
        level: 1, // Only top-level accounts
      },
      orderBy: { code: 'asc' },
    });

    return accounts.map((account) => ({
      code: account.code,
      name: account.name,
      level: account.level,
      currentPeriod: this.round(balances.get(account.id) || 0),
      previousPeriod: 0, // Would need previous period calculation
    }));
  }

  private async getIncomeStatementSection(
    companyId: string,
    year: number,
    month: number,
    type: AccountType,
  ): Promise<{ items: IncomeStatementItem[]; total: number; periodTotal: number }> {
    const accounts = await this.prisma.account.findMany({
      where: {
        companyId,
        isActive: true,
        type,
        level: 1,
      },
      orderBy: { code: 'asc' },
    });

    const items: IncomeStatementItem[] = [];
    let total = 0;
    let periodTotal = 0;

    for (const account of accounts) {
      // Current period
      const periodEntries = await this.prisma.voucherEntry.findMany({
        where: {
          accountId: account.id,
          voucher: {
            companyId,
            status: 'POSTED',
            period: { year, month },
          },
        },
      });

      // Year to date
      const ytdEntries = await this.prisma.voucherEntry.findMany({
        where: {
          accountId: account.id,
          voucher: {
            companyId,
            status: 'POSTED',
            period: {
              year,
              month: { lte: month },
            },
          },
        },
      });

      const periodAmount =
        type === 'REVENUE'
          ? periodEntries.reduce((sum, e) => sum + (e.creditAmount?.toNumber() || 0), 0) -
            periodEntries.reduce((sum, e) => sum + (e.debitAmount?.toNumber() || 0), 0)
          : periodEntries.reduce((sum, e) => sum + (e.debitAmount?.toNumber() || 0), 0) -
            periodEntries.reduce((sum, e) => sum + (e.creditAmount?.toNumber() || 0), 0);

      const ytdAmount =
        type === 'REVENUE'
          ? ytdEntries.reduce((sum, e) => sum + (e.creditAmount?.toNumber() || 0), 0) -
            ytdEntries.reduce((sum, e) => sum + (e.debitAmount?.toNumber() || 0), 0)
          : ytdEntries.reduce((sum, e) => sum + (e.debitAmount?.toNumber() || 0), 0) -
            ytdEntries.reduce((sum, e) => sum + (e.creditAmount?.toNumber() || 0), 0);

      items.push({
        code: account.code,
        name: account.name,
        level: account.level,
        currentPeriod: this.round(periodAmount),
        yearToDate: this.round(ytdAmount),
      });

      total += ytdAmount;
      periodTotal += periodAmount;
    }

    return { items, total, periodTotal };
  }

  private round(value: number): number {
    return Math.round(value * 100) / 100;
  }
}
