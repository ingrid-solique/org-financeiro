import { http } from './http';
import type { IncomeFormValues, IncomeList } from '../types';

export async function getIncomeList(month: string): Promise<IncomeList> {
  const { data } = await http.get<IncomeList>('/incomes', { params: { month } });
  return data;
}

export async function createIncome(values: IncomeFormValues): Promise<void> {
  await http.post('/incomes', {
    type: values.type,
    description: values.description,
    amount: values.amount,
    date: values.date,
    received: values.received,
    dayOfMonth: values.dayOfMonth,
    startMonth: values.startMonth,
  });
}

export async function updateUniqueIncome(id: number, values: IncomeFormValues): Promise<void> {
  await http.put(`/incomes/${id}`, {
    description: values.description,
    amount: values.amount,
    date: values.date,
  });
}

export async function updateRecurringIncome(recurringId: number, values: IncomeFormValues): Promise<void> {
  await http.put(`/incomes/recurring/${recurringId}`, {
    description: values.description,
    amount: values.amount,
    dayOfMonth: values.dayOfMonth,
  });
}

export async function setIncomeReceived(id: number, received: boolean): Promise<void> {
  await http.patch(`/incomes/${id}/receive`, { received });
}

export async function deleteUniqueIncome(id: number): Promise<void> {
  await http.delete(`/incomes/${id}`);
}

export async function endRecurringIncome(recurringId: number): Promise<void> {
  await http.delete(`/incomes/recurring/${recurringId}`);
}
