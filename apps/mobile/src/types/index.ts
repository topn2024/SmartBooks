// User roles
export type UserRole = 'ADMIN' | 'ACCOUNTANT' | 'MANAGER' | 'EMPLOYEE';

export const RoleLabels: Record<UserRole, string> = {
  ADMIN: '系统管理员',
  ACCOUNTANT: '财务人员',
  MANAGER: '公司管理者',
  EMPLOYEE: '普通员工',
};

// User types
export interface User {
  id: string;
  email: string;
  name?: string;
  tenantId: string;
  role: UserRole;
  companyId?: string;
  avatar?: string;
  phone?: string;
  department?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

// Company types
export interface Company {
  id: string;
  name: string;
  shortName?: string;
  taxNumber?: string;
  baseCurrency: string;
}

// Account types
export interface Account {
  id: string;
  companyId: string;
  code: string;
  name: string;
  type: 'ASSET' | 'LIABILITY' | 'EQUITY' | 'REVENUE' | 'COST' | 'EXPENSE';
  level: number;
  parentId?: string;
  isActive: boolean;
  direction: 'DEBIT' | 'CREDIT';
}

// Voucher types
export interface VoucherEntry {
  id: string;
  voucherId: string;
  accountId: string;
  accountCode?: string;
  accountName?: string;
  summary: string;
  debitAmount?: number;
  creditAmount?: number;
  customerId?: string;
  vendorId?: string;
  sequence: number;
}

export interface Voucher {
  id: string;
  companyId: string;
  periodId: string;
  voucherType: string;
  voucherNumber: string;
  voucherDate: string;
  attachmentCount: number;
  status: 'DRAFT' | 'PENDING' | 'POSTED' | 'VOIDED';
  entries: VoucherEntry[];
  createdAt: string;
  createdBy?: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface CreateVoucherEntryDto {
  accountId: string;
  summary?: string;
  debitAmount?: number;
  creditAmount?: number;
  customerId?: string;
  vendorId?: string;
}

export interface CreateVoucherDto {
  voucherType?: string;
  voucherDate: string;
  attachmentCount?: number;
  entries: CreateVoucherEntryDto[];
}

// Period types
export interface Period {
  id: string;
  year: number;
  month: number;
  status: 'OPEN' | 'CLOSING' | 'CLOSED';
}

// Customer/Vendor types
export interface Customer {
  id: string;
  code: string;
  name: string;
  shortName?: string;
  contact?: string;
  phone?: string;
  isActive: boolean;
}

export interface Vendor {
  id: string;
  code: string;
  name: string;
  shortName?: string;
  contact?: string;
  phone?: string;
  isActive: boolean;
}

// ============== Expense/Reimbursement Types ==============

export type ExpenseStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED' | 'PAID' | 'CANCELLED';

export const ExpenseStatusLabels: Record<ExpenseStatus, string> = {
  DRAFT: '草稿',
  PENDING: '待审批',
  APPROVED: '已批准',
  REJECTED: '已拒绝',
  PAID: '已付款',
  CANCELLED: '已取消',
};

export type ExpenseCategory =
  | 'TRAVEL'      // 差旅费
  | 'MEAL'        // 餐饮费
  | 'TRANSPORT'   // 交通费
  | 'OFFICE'      // 办公用品
  | 'ENTERTAINMENT' // 业务招待
  | 'COMMUNICATION' // 通讯费
  | 'OTHER';      // 其他

export const ExpenseCategoryLabels: Record<ExpenseCategory, string> = {
  TRAVEL: '差旅费',
  MEAL: '餐饮费',
  TRANSPORT: '交通费',
  OFFICE: '办公用品',
  ENTERTAINMENT: '业务招待',
  COMMUNICATION: '通讯费',
  OTHER: '其他',
};

export interface ExpenseItem {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string;
  receiptUrl?: string;
}

export interface ExpenseReport {
  id: string;
  companyId: string;
  employeeId: string;
  employeeName: string;
  department?: string;
  title: string;
  description?: string;
  totalAmount: number;
  status: ExpenseStatus;
  items: ExpenseItem[];
  attachments: string[];
  submittedAt?: string;
  approvedAt?: string;
  approvedBy?: string;
  approverName?: string;
  rejectionReason?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateExpenseReportDto {
  title: string;
  description?: string;
  items: Omit<ExpenseItem, 'id'>[];
  attachments?: string[];
}

// ============== Approval Types ==============

export type ApprovalType = 'EXPENSE' | 'LEAVE' | 'PURCHASE' | 'CONTRACT';

export interface ApprovalItem {
  id: string;
  type: ApprovalType;
  title: string;
  description?: string;
  amount?: number;
  submitterId: string;
  submitterName: string;
  department?: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submittedAt: string;
  createdAt: string;
}

// ============== Admin Types ==============

export interface SystemUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  department?: string;
  phone?: string;
  isActive: boolean;
  lastLoginAt?: string;
  createdAt: string;
}

export interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  totalVouchers: number;
  pendingApprovals: number;
  pendingExpenses: number;
}

// Report types
export interface TrialBalanceItem {
  accountId: string;
  accountCode: string;
  accountName: string;
  openingDebit: number;
  openingCredit: number;
  periodDebit: number;
  periodCredit: number;
  closingDebit: number;
  closingCredit: number;
}

// API Response types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
