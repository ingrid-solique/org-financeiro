import type { BudgetItem } from '../types';

export type BudgetStatus = 'ok' | 'warning' | 'over';

/** A partir de 80% do orçamento a barra fica amarela (como no Organizze). */
export const WARNING_RATIO = 0.8;

/** Situação de uma categoria orçada; null quando não tem orçamento. */
export function budgetStatus(item: Pick<BudgetItem, 'budget' | 'spent'>): BudgetStatus | null {
  if (item.budget == null) return null;
  if (item.spent > item.budget) return 'over';
  return item.budget > 0 && item.spent / item.budget >= WARNING_RATIO ? 'warning' : 'ok';
}

/** Cor da barra: roxo dentro do orçamento, âmbar perto do limite, vermelho quando passou. */
export const STATUS_COLOR: Record<BudgetStatus, string> = {
  ok: 'var(--color-primary)',
  warning: 'var(--color-warning)',
  over: 'var(--color-out)',
};

/** Percentual usado (0–100) para a barra. */
export function usedPercent(item: Pick<BudgetItem, 'budget' | 'spent'>): number {
  if (!item.budget) return 0;
  return Math.max(0, Math.min(100, (item.spent / item.budget) * 100));
}
