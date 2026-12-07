import { shiftMonth } from './format';
import type { CreditCard } from '../types';

/** O cartão padrão (o servidor manda primeiro); null se a lista ainda não carregou. */
export function defaultCard(cards: CreditCard[]): CreditCard | null {
  return cards.find((c) => c.defaultCard) ?? cards[0] ?? null;
}

/** Mesma regra do servidor: até o fechamento paga no mês seguinte; depois, no outro. */
export function invoiceMonthOf(date: Date, closingDay: number): string {
  const base = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
  return date.getDate() <= closingDay ? shiftMonth(base, 1) : shiftMonth(base, 2);
}

/** Fechamento do cartão escolhido (ou do padrão). */
export function closingDayOf(cards: CreditCard[], cardId: number | null): number {
  return (cards.find((c) => c.id === cardId) ?? defaultCard(cards))?.closingDay ?? 25;
}
