import { request, toQuery } from './client';
import type {
  Category,
  MonthlySummary,
  Session,
  Transaction,
  TransactionInput,
  TransactionPage,
  TransactionType,
  TrendPoint,
  User,
} from './types';

interface Data<T> {
  data: T;
}

const unwrap = <T>({ data }: Data<T>): T => data;

export const authApi = {
  register: (input: { name: string; email: string; password: string }) =>
    request<Session>('POST', '/auth/register', input),
  login: (input: { email: string; password: string }) =>
    request<Session>('POST', '/auth/login', input),
  me: () => request<{ user: User }>('GET', '/auth/me').then(({ user }) => user),
};

export const categoriesApi = {
  list: () => request<Data<Category[]>>('GET', '/categories').then(unwrap),
  create: (input: { name: string; type: TransactionType }) =>
    request<Data<Category>>('POST', '/categories', input).then(unwrap),
  rename: (id: string, name: string) =>
    request<Data<Category>>('PATCH', `/categories/${id}`, { name }).then(unwrap),
  remove: (id: string) => request<void>('DELETE', `/categories/${id}`),
};

export interface TransactionFilters {
  month?: string;
  type?: TransactionType | '';
  categoryId?: string;
  page?: number;
}

export const transactionsApi = {
  list: (filters: TransactionFilters) =>
    request<TransactionPage>('GET', `/transactions?${toQuery({ ...filters })}`),
  create: (input: TransactionInput) =>
    request<Data<Transaction>>('POST', '/transactions', input).then(unwrap),
  update: (id: string, input: TransactionInput) =>
    request<Data<Transaction>>('PUT', `/transactions/${id}`, input).then(unwrap),
  remove: (id: string) => request<void>('DELETE', `/transactions/${id}`),
};

export const summaryApi = {
  monthly: (month: string) =>
    request<Data<MonthlySummary>>('GET', `/summary/monthly?${toQuery({ month })}`).then(unwrap),
  trend: (month: string, months = 6) =>
    request<Data<TrendPoint[]>>('GET', `/summary/trend?${toQuery({ month, months })}`).then(unwrap),
};
