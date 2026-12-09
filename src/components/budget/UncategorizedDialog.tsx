import { useEffect, useRef, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { Dropdown } from 'primereact/dropdown';
import { Button } from 'primereact/button';
import { CATEGORY_PANEL_CLASS, categoryItemTemplate } from '../CategoryField';
import { getUncategorized } from '../../api/budgets';
import { listCategories } from '../../api/categories';
import { sortCategories } from '../../utils/categories';
import { PAYMENT_LABEL } from '../../utils/paymentMethods';
import { formatDate, money, monthNameSlashYear } from '../../utils/format';
import type { Category, ExpenseKind, UncategorizedItem } from '../../types';

interface UncategorizedDialogProps {
  visible: boolean;
  month: string;
  onHide: () => void;
  onSave: (items: { kind: ExpenseKind; id: number; categoryId: number }[]) => Promise<void>;
}

const SOFT = { color: 'var(--color-text-soft)' } as const;
const keyOf = (item: UncategorizedItem) => `${item.kind}-${item.id}`;

function detail(item: UncategorizedItem): string {
  const parts = [formatDate(item.date)];
  parts.push(item.cardName ? `Cartão ${item.cardName}` : PAYMENT_LABEL[item.paymentMethod]);
  if (item.installmentInfo) parts.push(`parcela ${item.installmentInfo}`);
  if (item.kind === 'FIXED') parts.push('fixa: vale para todos os meses');
  return parts.join(' · ');
}

/** Despesas sem categoria do mês, cada uma com o seletor de categoria; salva todas de uma vez. */
export function UncategorizedDialog({ visible, month, onHide, onSave }: UncategorizedDialogProps) {
  const [items, setItems] = useState<UncategorizedItem[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [chosen, setChosen] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const hide = useRef(onHide);
  hide.current = onHide;

  useEffect(() => {
    if (!visible) { setItems(null); setChosen({}); return; }
    let cancelled = false;
    Promise.all([getUncategorized(month), listCategories()]).then(([list, cats]) => {
      if (cancelled) return;
      setItems(list);
      setCategories(sortCategories(cats));
    }).catch(() => { if (!cancelled) hide.current(); });
    return () => { cancelled = true; };
  }, [visible, month]);

  const selected = (items ?? []).filter((i) => chosen[keyOf(i)] != null);
  const choose = (item: UncategorizedItem, categoryId: number | null) => setChosen((prev) => {
    const next = { ...prev };
    if (categoryId == null) delete next[keyOf(item)]; else next[keyOf(item)] = categoryId;
    return next;
  });

  async function save() {
    setSaving(true);
    try {
      await onSave(selected.map((i) => ({ kind: i.kind, id: i.id, categoryId: chosen[keyOf(i)] })));
      onHide();
    } catch { /* o interceptor já mostrou o erro */ } finally { setSaving(false); }
  }

  return (
    <Dialog header={`Sem categoria · ${monthNameSlashYear(month)}`} visible={visible} onHide={onHide}
      style={{ width: 'min(520px, 96vw)' }} modal
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label={`Salvar ${selected.length}`} loading={saving} disabled={selected.length === 0 || saving}
          onClick={save} />
      </>}>
      {!items ? (
        <p style={{ ...SOFT, textAlign: 'center' }}>Carregando…</p>
      ) : items.length === 0 ? (
        <div className="empty-state" style={{ padding: '24px 8px' }}>
          <i className="pi pi-check-circle" />
          <p>Todas as despesas deste mês têm categoria.</p>
        </div>
      ) : (
        <div className="row-list">
          <small style={SOFT}>Escolha a categoria das que quiser e salve. As outras continuam sem categoria.</small>
          {items.map((item) => (
            <div key={keyOf(item)} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: 12 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="budget-name" style={{ fontWeight: 600 }}>{item.description}</div>
                  <small style={SOFT}>{detail(item)}</small>
                </div>
                <span style={{ fontWeight: 700, whiteSpace: 'nowrap', color: item.amount < 0 ? 'var(--color-in)' : undefined }}>
                  {money(item.amount)}
                </span>
              </div>
              <Dropdown value={chosen[keyOf(item)] ?? null} options={categories} optionLabel="name" optionValue="id"
                placeholder="Escolher categoria" showClear filter itemTemplate={categoryItemTemplate}
                panelClassName={CATEGORY_PANEL_CLASS} style={{ width: '100%' }}
                aria-label={`Categoria de ${item.description} de ${formatDate(item.date)}`}
                onChange={(e) => choose(item, (e.value as number | null) ?? null)} />
            </div>
          ))}
        </div>
      )}
    </Dialog>
  );
}
