import { useEffect, useMemo, useState } from 'react';
import type { ConfirmImportRow, ImportPreview, ImportPreviewRow } from '../types';

export interface ReviewRow {
  date: string;
  description: string;
  amount: number;
  installmentInfo: string | null;
  externalId: string;
}

/** Compras do mesmo estabelecimento: uma categoria vale para o grupo todo. */
export interface ReviewGroup {
  key: string;
  name: string;
  rows: ReviewRow[];
  total: number;
  suggestedCategoryId: number | null;
  suggestionSource: ImportPreviewRow['suggestionSource'];
}

function merchantKey(description: string): string {
  return description.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function buildGroups(preview: ImportPreview | null): ReviewGroup[] {
  const groups = new Map<string, ReviewGroup>();
  for (const row of preview?.rows ?? []) {
    if (row.status !== 'NEW' || !row.date || !row.description || row.amount == null || !row.externalId) continue;
    const key = merchantKey(row.description);
    const group = groups.get(key) ?? {
      key, name: row.description, rows: [], total: 0,
      suggestedCategoryId: row.suggestedCategoryId, suggestionSource: row.suggestionSource,
    };
    group.rows.push({
      date: row.date, description: row.description, amount: row.amount,
      installmentInfo: row.installmentInfo, externalId: row.externalId,
    });
    group.total += row.amount;
    groups.set(key, group);
  }
  return [...groups.values()];
}

/** Estado da revisão: categoria por grupo, grupos incluídos e mês de pagamento da fatura. */
export function useImportReview(preview: ImportPreview | null) {
  const groups = useMemo(() => buildGroups(preview), [preview]);
  const skipped = useMemo(() => (preview?.rows ?? []).filter((r) => r.status !== 'NEW'), [preview]);
  const [categoryByGroup, setCategoryByGroup] = useState<Record<string, number | null>>({});
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [paymentMonth, setPaymentMonth] = useState('');

  useEffect(() => {
    setCategoryByGroup(Object.fromEntries(groups.map((g) => [g.key, g.suggestedCategoryId])));
    setExcluded(new Set());
    setPaymentMonth(preview?.paymentMonth ?? '');
  }, [groups, preview]);

  const included = groups.filter((g) => !excluded.has(g.key));

  function toggle(key: string) {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  function buildRows(): ConfirmImportRow[] {
    return included.flatMap((g) => g.rows.map((r) => ({
      date: r.date, description: r.description, amount: r.amount, installmentInfo: r.installmentInfo,
      categoryId: categoryByGroup[g.key] ?? null, paymentMonth, externalId: r.externalId,
    })));
  }

  return {
    groups, skipped, paymentMonth, setPaymentMonth, buildRows, toggle,
    isIncluded: (key: string) => !excluded.has(key),
    categoryOf: (key: string) => categoryByGroup[key] ?? null,
    setCategory: (key: string, id: number | null) => setCategoryByGroup((p) => ({ ...p, [key]: id })),
    includedCount: included.reduce((n, g) => n + g.rows.length, 0),
    includedTotal: included.reduce((sum, g) => sum + g.total, 0),
    uncategorizedGroups: included.filter((g) => (categoryByGroup[g.key] ?? null) === null).length,
  };
}
