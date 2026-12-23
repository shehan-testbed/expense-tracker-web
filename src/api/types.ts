export type TransactionType = 'income' | 'expense';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Session {
  token: string;
  user: User;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
}

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  categoryId: string;
  date: string;
  description: string;
}

export interface Transaction extends TransactionInput {
  id: string;
}

export interface TransactionPage {
  data: Transaction[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface CategoryTotal {
  categoryId: string;
  name: string;
  type: TransactionType;
  total: number;
  count: number;
}

export interface MonthlySummary {
  month: string;
  income: number;
  expenses: number;
  balance: number;
  byCategory: CategoryTotal[];
}

export interface TrendPoint {
  month: string;
  income: number;
  expenses: number;
}
