import { http } from './http';
import type { CardInvoice, ExpenseList } from '../types';

export async function getExpenseList(month: string): Promise<ExpenseList> {
  const { data } = await http.get<ExpenseList>('/expenses', { params: { month } });
  return data;
}

/** Fatura de um cartão no mês de pagamento. */
export async function getCardInvoice(month: string, cardId: number | null): Promise<CardInvoice> {
  const { data } = await http.get<CardInvoice>(`/card-invoices/${month}`, { params: { cardId: cardId ?? undefined } });
  return data;
}

export async function setCardInvoicePaid(month: string, paid: boolean, cardId: number | null): Promise<CardInvoice> {
  const { data } = await http.patch<CardInvoice>(`/card-invoices/${month}/pay`, { paid },
    { params: { cardId: cardId ?? undefined } });
  return data;
}
