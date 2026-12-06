import { http } from './http';
import type { CreateVariableExpensePayload, VariableExpense } from '../types';

export async function updateVariableExpense(
  id: number,
  payload: CreateVariableExpensePayload,
): Promise<VariableExpense> {
  const { data } = await http.put<VariableExpense>(`/variable-expenses/${id}`, payload);
  return data;
}

export async function deleteVariableExpense(id: number): Promise<void> {
  await http.delete(`/variable-expenses/${id}`);
}

/** Despesas variáveis cujo pagamento cai no mês (cartão pela fatura; as demais pelo vencimento). */
export async function listByPaymentMonth(month: string): Promise<VariableExpense[]> {
  const { data } = await http.get<{ expenses: VariableExpense[] }>('/variable-expenses', {
    params: { month, view: 'PAYMENT' },
  });
  return data.expenses;
}

/** Marca/desmarca o pagamento de despesa fora do cartão (no cartão, quem paga é a fatura). */
export async function setPurchasePaid(id: number, paid: boolean): Promise<VariableExpense> {
  const { data } = await http.patch<VariableExpense>(`/variable-expenses/${id}/pay`, { paid });
  return data;
}
