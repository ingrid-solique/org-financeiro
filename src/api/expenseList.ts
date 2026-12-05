import { http } from './http';
import type { CardInvoice, ExpenseList } from '../types';

export async function getExpenseList(month: string): Promise<ExpenseList> {
  const { data } = await http.get<ExpenseList>('/expenses', { params: { month } });
  return data;
}

export async function getCardInvoice(month: string): Promise<CardInvoice> {
  const { data } = await http.get<CardInvoice>(`/card-invoices/${month}`);
  return data;
}

export async function setCardInvoicePaid(month: string, paid: boolean): Promise<CardInvoice> {
  const { data } = await http.patch<CardInvoice>(`/card-invoices/${month}/pay`, { paid });
  return data;
}
