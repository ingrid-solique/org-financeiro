import { INDEXER_OPTIONS, LIQUIDITY_OPTIONS, TYPE_OPTIONS, describeRate, labelOf } from './investments';
import type { Investment, Liquidity } from '../types';

export type PortfolioSort = 'DEFAULT' | 'NAME_ASC' | 'NAME_DESC' | 'OPENED_DESC' | 'OPENED_ASC';

/** Rótulos curtos para caber em 375px; a ordem por data usa a data de aplicação. */
export const SORT_OPTIONS: { label: string; value: PortfolioSort }[] = [
  { label: 'Vencimento', value: 'DEFAULT' },
  { label: 'Nome (A–Z)', value: 'NAME_ASC' },
  { label: 'Nome (Z–A)', value: 'NAME_DESC' },
  { label: 'Mais recentes', value: 'OPENED_DESC' },
  { label: 'Mais antigas', value: 'OPENED_ASC' },
];

export interface PortfolioFilter {
  text: string;
  holderIds: number[];
  bankIds: number[];
  liquidities: Liquidity[];
  sort: PortfolioSort;
}

export const EMPTY_FILTER: PortfolioFilter = { text: '', holderIds: [], bankIds: [], liquidities: [], sort: 'DEFAULT' };

/** Quantos filtros de seleção estão ativos (a busca por texto e a ordem não contam). */
export function activeFilterCount(f: PortfolioFilter): number {
  return [f.holderIds, f.bankIds, f.liquidities].filter((list) => list.length > 0).length;
}

const fold = (s: string) => s.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();

/** Texto pesquisável do título: nome, tipo, banco, titular, taxa e liquidez. */
function haystack(inv: Investment): string {
  return fold([
    inv.name, labelOf(TYPE_OPTIONS, inv.type), inv.bankName ?? '', inv.holderName ?? '',
    describeRate(inv.indexer, inv.rate), labelOf(INDEXER_OPTIONS, inv.indexer), labelOf(LIQUIDITY_OPTIONS, inv.liquidity),
  ].join(' '));
}

const BY_NAME = (a: Investment, b: Investment) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' });
const BY_OPENED = (a: Investment, b: Investment) => a.openedDate.localeCompare(b.openedDate) || BY_NAME(a, b);

/** Aplica busca, filtros e ordem; 'DEFAULT' mantém a ordem do servidor (por vencimento). */
export function applyPortfolioFilter(items: Investment[], f: PortfolioFilter): Investment[] {
  const words = fold(f.text).split(/\s+/).filter(Boolean);
  const filtered = items.filter((inv) => {
    if (f.holderIds.length && (inv.holderId === null || !f.holderIds.includes(inv.holderId))) return false;
    if (f.bankIds.length && (inv.bankId === null || !f.bankIds.includes(inv.bankId))) return false;
    if (f.liquidities.length && !f.liquidities.includes(inv.liquidity)) return false;
    if (words.length === 0) return true;
    const text = haystack(inv);
    return words.every((w) => text.includes(w));
  });
  switch (f.sort) {
    case 'NAME_ASC': return [...filtered].sort(BY_NAME);
    case 'NAME_DESC': return [...filtered].sort((a, b) => BY_NAME(b, a));
    case 'OPENED_ASC': return [...filtered].sort(BY_OPENED);
    case 'OPENED_DESC': return [...filtered].sort((a, b) => BY_OPENED(b, a));
    default: return filtered;
  }
}

/** Opções de titular/banco a partir dos títulos da carteira (só o que está em uso, em ordem alfabética). */
export function optionsFrom(items: Investment[], pick: (inv: Investment) => [number | null, string | null]) {
  const map = new Map<number, string>();
  for (const inv of items) {
    const [id, name] = pick(inv);
    if (id !== null && name) map.set(id, name);
  }
  return [...map].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, 'pt-BR'));
}
