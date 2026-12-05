import { http } from './http';
import type { CreateExpensePayload } from '../types';

export interface BatchResult {
  type: string;
  variableExpenses: unknown[];
  fixedExpense: unknown | null;
}

export async function createExpense(payload: CreateExpensePayload): Promise<BatchResult> {
  const { data } = await http.post<BatchResult>('/expenses', payload);
  return data;
}
