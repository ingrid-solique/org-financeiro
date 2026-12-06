import { http } from './http';
import type {
  CreateFixedExpensePayload,
  FixedDeleteScope,
  FixedExpenseDefinition,
  FixedExpenseInstance,
} from '../types';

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

/** `month` ('YYYY-MM') é o mês da ocorrência escolhida; obrigatório para OCCURRENCE e FOLLOWING. */
export async function deleteFixedExpense(id: number, scope: FixedDeleteScope, month: string): Promise<void> {
  await http.delete(`/fixed-expenses/${id}`, { params: { scope, month } });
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
