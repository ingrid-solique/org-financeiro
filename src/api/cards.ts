import { http } from './http';
import type { CardValues, CreditCard } from '../types';

/** Cartões, o padrão primeiro. */
export async function listCards(): Promise<CreditCard[]> {
  const { data } = await http.get<CreditCard[]>('/cards');
  return data;
}

export async function createCard(values: CardValues): Promise<CreditCard> {
  const { data } = await http.post<CreditCard>('/cards', values);
  return data;
}

export async function updateCard(id: number, values: CardValues): Promise<CreditCard> {
  const { data } = await http.put<CreditCard>(`/cards/${id}`, values);
  return data;
}

/** Só cartão sem despesas e que não seja o padrão. */
export async function deleteCard(id: number): Promise<void> {
  await http.delete(`/cards/${id}`);
}
