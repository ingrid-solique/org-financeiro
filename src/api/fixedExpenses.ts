import { http } from './http';
import type {
  CreateFixedExpensePayload,
  FixedExpenseDefinition,
  FixedExpenseInstance,
  FixedExpenseMonthView,
} from '../types';

export async function getMonthView(month: string): Promise<FixedExpenseMonthView> {
  const { data } = await http.get<FixedExpenseMonthView>('/fixed-expenses', {
    params: { month },
  });
  return data;
}

export async function listFixedExpenses(): Promise<FixedExpenseDefinition[]> {
  const { data } = await http.get<FixedExpenseDefinition[]>('/fixed-expenses');
  return data;
}

export async function createFixedExpense(
  payload: CreateFixedExpensePayload,
): Promise<FixedExpenseDefinition> {
  const { data } = await http.post<FixedExpenseDefinition>('/fixed-expenses', payload);
  return data;
}

export async function updateFixedExpense(
  id: number,
  payload: CreateFixedExpensePayload & { active: boolean },
): Promise<FixedExpenseDefinition> {
  const { data } = await http.put<FixedExpenseDefinition>(`/fixed-expenses/${id}`, payload);
  return data;
}

export async function deleteFixedExpense(id: number): Promise<void> {
  await http.delete(`/fixed-expenses/${id}`);
}

export async function markInstancePaid(
  instanceId: number,
  paid: boolean,
): Promise<FixedExpenseInstance> {
  const { data } = await http.patch<FixedExpenseInstance>(
    `/fixed-expenses/instances/${instanceId}/pay`,
    { paid },
  );
  return data;
}
