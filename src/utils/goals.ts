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

/** Percentual de cada título já usado por metas que não são a informada. */
export function usedByOtherGoals(goals: Goal[], goalId: number): Record<number, number> {
  const used: Record<number, number> = {};
  for (const goal of goals) {
    if (goal.id === goalId) continue;
    for (const a of goal.allocations) used[a.investmentId] = (used[a.investmentId] ?? 0) + a.percent;
  }
  return used;
}
