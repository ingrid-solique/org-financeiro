import { useEffect, useMemo, useState } from 'react';
import type { ConfirmImportRow, ImportPreview, ImportPreviewRow } from '../types';

/** Uma compra nova do arquivo; cada uma recebe a própria categoria. */
export interface ReviewRow {
  /** Identificador estável da compra (o hash da linha). */
  key: string;
  date: string;
  description: string;
  amount: number;
  installmentInfo: string | null;
  suggestedCategoryId: number | null;
  suggestionSource: ImportPreviewRow['suggestionSource'];
}

function buildRows(preview: ImportPreview | null): ReviewRow[] {
  return (preview?.rows ?? [])
    .filter((r) => r.status === 'NEW' && r.date && r.description && r.amount != null && r.externalId)
    .map((r) => ({
      key: r.externalId!, date: r.date!, description: r.description!, amount: r.amount!,
      installmentInfo: r.installmentInfo, suggestedCategoryId: r.suggestedCategoryId, suggestionSource: r.suggestionSource,
    }));
}

/** Estado da revisão: categoria por compra, compras incluídas e mês de pagamento da fatura. */
export function useImportReview(preview: ImportPreview | null) {
  const rows = useMemo(() => buildRows(preview), [preview]);
  const skipped = useMemo(() => (preview?.rows ?? []).filter((r) => r.status !== 'NEW'), [preview]);
  const [categoryByRow, setCategoryByRow] = useState<Record<string, number | null>>({});
  const [excluded, setExcluded] = useState<Set<string>>(new Set());
  const [paymentMonth, setPaymentMonth] = useState('');

  useEffect(() => {
    setCategoryByRow(Object.fromEntries(rows.map((r) => [r.key, r.suggestedCategoryId])));
    setExcluded(new Set());
    setPaymentMonth(preview?.paymentMonth ?? '');
  }, [rows, preview]);

  const included = rows.filter((r) => !excluded.has(r.key));

  function toggle(key: string) {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (!next.delete(key)) next.add(key);
      return next;
    });
  }

  function buildConfirmRows(): ConfirmImportRow[] {
    return included.map((r) => ({
      date: r.date, description: r.description, amount: r.amount, installmentInfo: r.installmentInfo,
      categoryId: categoryByRow[r.key] ?? null, paymentMonth, externalId: r.key,
    }));
  }

  return {
    rows, skipped, paymentMonth, setPaymentMonth, buildRows: buildConfirmRows, toggle,
    isIncluded: (key: string) => !excluded.has(key),
    categoryOf: (key: string) => categoryByRow[key] ?? null,
    setCategory: (key: string, id: number | null) => setCategoryByRow((p) => ({ ...p, [key]: id })),
    includedCount: included.length,
    includedTotal: included.reduce((sum, r) => sum + r.amount, 0),
    uncategorizedCount: included.filter((r) => (categoryByRow[r.key] ?? null) === null).length,
  };
}
