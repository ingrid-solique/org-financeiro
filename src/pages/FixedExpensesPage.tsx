import { useCallback, useEffect, useState } from 'react';
import { Button } from 'primereact/button';
import { MonthSelector } from '../components/MonthSelector';
import { InstanceRow } from '../components/fixed/InstanceRow';
import { FixedExpenseDialog } from '../components/fixed/FixedExpenseDialog';
import { ManageDefinitionsDialog } from '../components/fixed/ManageDefinitionsDialog';
import { getMonthView, listFixedExpenses, markInstancePaid, createFixedExpense, updateFixedExpense, deleteFixedExpense } from '../api/fixedExpenses';
import { listCategories } from '../api/categories';
import { notify } from '../components/ToastHost';
import { currentMonth, money } from '../utils/format';
import type {
  Category,
  FixedExpenseDefinition,
  FixedExpenseInstance,
  FixedExpenseMonthView,
} from '../types';

export function FixedExpensesPage() {
  const [month, setMonth] = useState(currentMonth());
  const [view, setView] = useState<FixedExpenseMonthView | null>(null);
  const [definitions, setDefinitions] = useState<FixedExpenseDefinition[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [formVisible, setFormVisible] = useState(false);
  const [editing, setEditing] = useState<FixedExpenseDefinition | null>(null);
  const [manageVisible, setManageVisible] = useState(false);

  const refresh = useCallback(async (m: string) => {
    setLoading(true);
    try {
      const [monthView, defs, cats] = await Promise.all([
        getMonthView(m),
        listFixedExpenses(),
        listCategories(),
      ]);
      setView(monthView);
      setDefinitions(defs);
      setCategories(cats);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh(month);
  }, [month, refresh]);

  async function togglePaid(instance: FixedExpenseInstance) {
    try {
      const updated = await markInstancePaid(instance.id, !instance.paid);
      setView((v) =>
        v
          ? { ...v, instances: v.instances.map((i) => (i.id === updated.id ? { ...i, ...updated } : i)) }
          : v,
      );
      notify({
        severity: 'success',
        summary: updated.paid ? 'Marcada como paga' : 'Pagamento desfeito',
        detail: instance.description,
      });
    } catch {
      /* toast já exibido pelo interceptor */
    }
  }

  async function saveDefinition(payload: {
    description: string;
    amount: number;
    dueDay: number;
    categoryId: number | null;
    active: boolean;
  }) {
    if (editing) {
      await updateFixedExpense(editing.id, payload);
    } else {
      await createFixedExpense(payload);
    }
    notify({ severity: 'success', summary: 'Despesa fixa salva' });
    await refresh(month);
  }

  async function removeDefinition(def: FixedExpenseDefinition) {
    if (!window.confirm(`Excluir "${def.description}"? As instâncias do mês também serão removidas.`)) return;
    await deleteFixedExpense(def.id);
    notify({ severity: 'info', summary: 'Despesa fixa excluída', detail: def.description });
    await refresh(month);
  }

  const total = (view?.totalPaid ?? 0) + (view?.totalPending ?? 0);

  return (
    <section>
      <h1 className="page-title">Despesas fixas</h1>
      <p className="page-sub">Recorrentes do mês: vencimento e status de pagamento</p>

      <div className="toolbar">
        <MonthSelector month={month} onChange={setMonth} />
        <div style={{ display: 'flex', gap: 8 }}>
          <Button label="Gerenciar" icon="pi pi-list" outlined size="small" onClick={() => setManageVisible(true)} />
          <Button
            label="Nova fixa"
            icon="pi pi-plus"
            onClick={() => { setEditing(null); setFormVisible(true); }}
          />
        </div>
      </div>

      <div className="summary-strip">
        <div className="card">
          <div className="summary-label">Pago</div>
          <div className="summary-value in">{money(view?.totalPaid ?? 0)}</div>
        </div>
        <div className="card">
          <div className="summary-label">Pendente</div>
          <div className="summary-value out">{money(view?.totalPending ?? 0)}</div>
        </div>
        <div className="card" style={{ gridColumn: 'span 2' }}>
          <div className="summary-label">Total do mês</div>
          <div className="summary-value">{loading ? '…' : money(total)}</div>
        </div>
      </div>

      {loading ? (
        <p style={{ color: 'var(--color-text-soft)', textAlign: 'center', padding: 32 }}>Carregando…</p>
      ) : view && view.instances.length > 0 ? (
        <div className="row-list">
          {view.instances.map((instance) => (
            <InstanceRow key={instance.id} instance={instance} onTogglePaid={togglePaid} />
          ))}
        </div>
      ) : (
        <div className="empty-state card">
          <i className="pi pi-calendar" />
          <p>Nenhuma despesa fixa neste mês.</p>
          <Button label="Cadastrar a primeira" size="small" onClick={() => { setEditing(null); setFormVisible(true); }} />
        </div>
      )}

      <FixedExpenseDialog
        visible={formVisible}
        editing={editing}
        categories={categories}
        onHide={() => setFormVisible(false)}
        onSave={saveDefinition}
      />

      <ManageDefinitionsDialog
        visible={manageVisible}
        definitions={definitions}
        onHide={() => setManageVisible(false)}
        onEdit={(def) => { setEditing(def); setManageVisible(false); setFormVisible(true); }}
        onDelete={removeDefinition}
      />
    </section>
  );
}
