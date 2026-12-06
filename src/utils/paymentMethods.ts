import type { ExpenseType, PaymentMethod } from '../types';

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
  CASH: 'Dinheiro',
  PIX: 'Pix',
  CREDIT_CARD: 'Cartão',
  STORE_CREDIT: 'Crediário',
};

export const PAYMENT_ICON: Record<PaymentMethod, string> = {
  CASH: 'pi pi-money-bill',
  PIX: 'pi pi-bolt',
  CREDIT_CARD: 'pi pi-credit-card',
  STORE_CREDIT: 'pi pi-book',
};

/** Formas aceitas por tipo: parcelada só no cartão ou no crediário; fixa e única sem crediário. */
export const METHODS_BY_TYPE: Record<ExpenseType, PaymentMethod[]> = {
  UNIQUE: ['PIX', 'CASH', 'CREDIT_CARD'],
  FIXED: ['PIX', 'CASH', 'CREDIT_CARD'],
  INSTALLMENT: ['CREDIT_CARD', 'STORE_CREDIT'],
};

/** Forma usada ao trocar de tipo: mantém a atual se ainda for aceita. */
export function methodFor(type: ExpenseType, current: PaymentMethod): PaymentMethod {
  return METHODS_BY_TYPE[type].includes(current) ? current : METHODS_BY_TYPE[type][0];
}
