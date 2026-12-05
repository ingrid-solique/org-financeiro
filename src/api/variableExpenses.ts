import { http } from './http';
import type { CreateVariableExpensePayload, VariableExpense } from '../types';

export async function updateVariableExpense(
  id: number,
  payload: CreateVariableExpensePayload & { paymentMonth: string },
): Promise<VariableExpense> {
  const { data } = await http.put<VariableExpense>(`/variable-expenses/${id}`, payload);
  return data;
}

export async function deleteVariableExpense(id: number): Promise<void> {
  await http.delete(`/variable-expenses/${id}`);
}
