import { NavigatorScreenParams } from '@react-navigation/native';

// Auth Stack
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

// ============== Role-based Tab Navigators ==============

// Accountant Tab Navigator (财务人员)
export type AccountantTabParamList = {
  Home: undefined;
  Vouchers: undefined;
  QuickEntry: undefined;
  Reports: undefined;
  Settings: undefined;
};

// Employee Tab Navigator (普通员工)
export type EmployeeTabParamList = {
  EmployeeHome: undefined;
  ExpenseList: undefined;
  ExpenseCreate: undefined;
  Settings: undefined;
};

// Manager Tab Navigator (公司管理者)
export type ManagerTabParamList = {
  ManagerHome: undefined;
  ApprovalList: { status?: string };
  ExpenseStats: undefined;
  TeamOverview: undefined;
  Settings: undefined;
};

// Admin Tab Navigator (系统管理员)
export type AdminTabParamList = {
  AdminHome: undefined;
  UserList: undefined;
  UserCreate: undefined;
  CompanySettings: undefined;
  SystemLogs: undefined;
  Settings: undefined;
};

// Main Tab Navigator (legacy - mapped to Accountant)
export type MainTabParamList = AccountantTabParamList;

// ============== Shared Stacks ==============

// Voucher Stack (财务人员)
export type VoucherStackParamList = {
  VoucherList: undefined;
  VoucherDetail: { id: string };
  VoucherCreate: undefined;
  VoucherEdit: { id: string };
  AccountSelect: { onSelect: (account: any) => void };
  CameraCapture: undefined;
};

// Report Stack (财务人员)
export type ReportStackParamList = {
  ReportHome: undefined;
  TrialBalance: undefined;
  BalanceSheet: undefined;
  IncomeStatement: undefined;
  Ledger: { accountId?: string };
};

// Expense Stack (员工/管理者)
export type ExpenseStackParamList = {
  ExpenseList: { status?: string };
  ExpenseDetail: { id: string };
  ExpenseCreate: undefined;
  ExpenseEdit: { id: string };
};

// Approval Stack (管理者)
export type ApprovalStackParamList = {
  ApprovalList: { status?: string };
  ApprovalDetail: { id: string; type: string };
};

// Admin Stack (系统管理员)
export type AdminStackParamList = {
  UserList: undefined;
  UserDetail: { id: string };
  UserCreate: undefined;
  UserEdit: { id: string };
  CompanySettings: undefined;
  SystemLogs: undefined;
};

// ============== Root Navigator ==============

export type RootStackParamList = {
  // Auth
  Auth: NavigatorScreenParams<AuthStackParamList>;

  // Role-based main navigators
  Main: NavigatorScreenParams<AccountantTabParamList>;
  AccountantMain: NavigatorScreenParams<AccountantTabParamList>;
  EmployeeMain: NavigatorScreenParams<EmployeeTabParamList>;
  ManagerMain: NavigatorScreenParams<ManagerTabParamList>;
  AdminMain: NavigatorScreenParams<AdminTabParamList>;

  // Shared screens
  VoucherDetail: { id: string };
  TrialBalance: undefined;

  // Employee screens
  ExpenseDetail: { id: string };
  ExpenseCreate: undefined;
  ExpenseEdit: { id: string };

  // Manager screens
  ApprovalList: { status?: string };
  ExpenseStats: undefined;
  TeamOverview: undefined;

  // Admin screens
  UserCreate: undefined;
  UserDetail: { id: string };
  CompanySettings: undefined;
  SystemLogs: undefined;

  // Legacy stacks
  VoucherStack: NavigatorScreenParams<VoucherStackParamList>;
  ReportStack: NavigatorScreenParams<ReportStackParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
