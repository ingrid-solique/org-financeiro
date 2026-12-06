import { fromIsoDate } from './format';
import type { Goal } from '../types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Dias de hoje até a data (negativo se já passou). */
export function daysUntil(iso: string, today: Date = new Date()): number {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((fromIsoDate(iso).getTime() - start.getTime()) / DAY_MS);
}

/** "faltam 45 dias", "hoje", "venceu há 3 dias". */
export function deadlineText(iso: string, today?: Date): string {
  const days = daysUntil(iso, today);
  if (days === 0) return 'vence hoje';
  if (days > 0) return `faltam ${days} ${days === 1 ? 'dia' : 'dias'}`;
  return `venceu há ${-days} ${days === -1 ? 'dia' : 'dias'}`;
}

/**
 * Quantos aportes mensais cabem até o prazo: um por mês a partir de hoje, no mesmo dia do mês.
 * Ex.: hoje 06/12, prazo 23/06 → 7 (dez a jun); prazo 03/06 → 6 (o de junho cairia depois). 0 se já passou.
 */
export function monthlyContributions(targetIso: string, today: Date = new Date()): number {
  const target = fromIsoDate(targetIso);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (target < start) return 0;
  const months = (target.getFullYear() - start.getFullYear()) * 12 + (target.getMonth() - start.getMonth());
  return Math.max(1, months + (target.getDate() >= start.getDate() ? 1 : 0));
}

export interface MonthlySuggestion {
  amount: number;
  count: number;
}

/** Quanto aportar por mês para juntar `missing` até a data (sem contar rendimento); null se não se aplica. */
export function suggestMonthly(missing: number, targetIso: string, today?: Date): MonthlySuggestion | null {
  if (missing <= 0) return null;
  const count = monthlyContributions(targetIso, today);
  if (count === 0) return null;
  return { amount: Math.ceil((missing * 100) / count) / 100, count };
}

/** Sugestão de uma meta salva: o que ainda falta até o prazo dela. */
export function monthlySuggestion(goal: Goal, today?: Date): MonthlySuggestion | null {
  return goal.reached ? null : suggestMonthly(goal.missingAmount, goal.targetDate, today);
}

/** Percentual de cada título já usado por metas que não são a informada. */
export function usedByOtherGoals(goals: Goal[], goalId: number): Record<number, number> {
  const used: Record<number, number> = {};
  for (const goal of goals) {
    if (goal.id === goalId) continue;
    for (const a of goal.allocations) used[a.investmentId] = (used[a.investmentId] ?? 0) + a.percent;
  }
  return used;
}
