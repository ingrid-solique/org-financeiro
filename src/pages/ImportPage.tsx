import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { CategoryQuickAdd } from '../components/CategoryQuickAdd';
import { PaymentMonthField } from '../components/PaymentMonthField';
import { ImportGroupCard } from '../components/import/ImportGroupCard';
import { ImportHistory } from '../components/import/ImportHistory';
import { ImportSkippedPanel } from '../components/import/ImportSkippedPanel';
import { ImportUpload } from '../components/import/ImportUpload';
import { notify } from '../components/ToastHost';
import { useImportReview } from '../hooks/useImportReview';
import { confirmImport, deleteImport, listImports, previewNubankCsv } from '../api/imports';
import { listCategories } from '../api/categories';
import { sortCategories } from '../utils/categories';
import { money } from '../utils/format';
import type { Category, ImportBatch, ImportPreview } from '../types';

export function ImportPage() {
  const navigate = useNavigate();
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [batches, setBatches] = useState<ImportBatch[]>([]);
  const [quickAdd, setQuickAdd] = useState(false);
  const review = useImportReview(preview);

  const loadSide = useCallback(async () => {
    try {
      const [cats, history] = await Promise.all([listCategories(), listImports()]);
      setCategories(cats);
      setBatches(history);
    } catch { /* o interceptor já mostrou o erro */ }
  }, []);

  useEffect(() => { loadSide(); }, [loadSide]);

  async function readFile(file: File) {
    setReading(true);
    try { setPreview(await previewNubankCsv(file)); }
    catch { /* o interceptor já mostrou o erro */ }
    finally { setReading(false); }
  }

  async function confirm() {
    if (!preview) return;
    setSaving(true);
    try {
      const result = await confirmImport(preview.fileName, review.buildRows());
      if (result.imported === 0) {
        notify({ severity: 'info', summary: 'Nada novo para importar', detail: 'Todas as compras já tinham sido importadas.' });
        return;
      }
      notify({ severity: 'success', summary: `${result.imported} compras importadas`, detail: money(result.total) });
      navigate(`/despesas?month=${review.paymentMonth}`);
    } catch { /* o interceptor já mostrou o erro */ }
    finally { setSaving(false); }
  }

  function undo(batch: ImportBatch) {
    confirmDialog({
      message: `Desfazer a importação "${batch.fileName}"? As ${batch.rowCount} compras dela serão removidas.`,
      header: 'Desfazer importação', icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Desfazer', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await deleteImport(batch.id);
          notify({ severity: 'info', summary: 'Importação desfeita', detail: batch.fileName });
          await loadSide();
        } catch { /* o interceptor já mostrou o erro */ }
      },
    });
  }

  const canConfirm = review.includedCount > 0 && !!review.paymentMonth && !saving;
  const sortedCategories = sortCategories(categories);

  return (
    <section>
      <ConfirmDialog />
      <Button label="Despesas" icon="pi pi-arrow-left" text size="small" onClick={() => navigate('/despesas')}
        style={{ marginLeft: -8 }} />
      <h1 className="page-title">Importar fatura do Nubank</h1>
      <p className="page-sub">Revise as compras, escolha a categoria de cada estabelecimento e confirme.</p>

      {!preview ? (
        <>
          <ImportUpload busy={reading} onFile={readFile} />
          <ImportHistory batches={batches} onUndo={undo} />
        </>
      ) : (
        <>
          <div className="summary-strip" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <div className="card">
              <div className="summary-label">A importar</div>
              <div className="summary-value out">{money(review.includedTotal)}</div>
              <small>{review.includedCount} compras · {preview.fileName}</small>
            </div>
            <div className="card">
              <div className="summary-label">Sem categoria</div>
              <div className="summary-value">{review.uncategorizedGroups}</div>
              <small>estabelecimentos</small>
            </div>
          </div>

          <div className="card" style={{ marginBottom: 16 }}>
            <PaymentMonthField id="imp-pay" label="Mês de pagamento da fatura" value={review.paymentMonth}
              hint="Sugerido pela data no nome do arquivo. Vale para todas as compras." onChange={review.setPaymentMonth} />
          </div>

          <div className="toolbar" style={{ marginBottom: 10 }}>
            <strong>Estabelecimentos ({review.groups.length})</strong>
            <Button label="Nova categoria" icon="pi pi-plus" text size="small" onClick={() => setQuickAdd(true)} />
          </div>

          {review.groups.length === 0 ? (
            <div className="empty-state card">
              <i className="pi pi-check-circle" />
              <p>Nenhuma compra nova neste arquivo.</p>
            </div>
          ) : (
            <div className="row-list">
              {review.groups.map((group) => (
                <ImportGroupCard key={group.key} group={group} categories={sortedCategories}
                  categoryId={review.categoryOf(group.key)} included={review.isIncluded(group.key)}
                  onToggle={review.toggle} onCategory={review.setCategory} />
              ))}
            </div>
          )}

          <ImportSkippedPanel rows={review.skipped} />

          <div className="sticky-actions">
            <Button label="Cancelar" text onClick={() => setPreview(null)} disabled={saving} />
            <Button label={`Importar ${review.includedCount} compras`} loading={saving}
              disabled={!canConfirm} onClick={confirm} style={{ flex: 1 }} />
          </div>
        </>
      )}

      <CategoryQuickAdd visible={quickAdd} onHide={() => setQuickAdd(false)}
        onCreated={(cat) => setCategories((prev) => [...prev, cat])} />
    </section>
  );
}
