import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { confirmDialog } from 'primereact/confirmdialog';
import { ImportHistory } from '../import/ImportHistory';
import { notify } from '../ToastHost';
import { deleteImport, listImports } from '../../api/imports';
import type { ImportBatch } from '../../types';

/** Importações do Nubank já feitas, com a opção de desfazer uma inteira. */
export function ImportBatchesSection() {
  const navigate = useNavigate();
  const [batches, setBatches] = useState<ImportBatch[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try { setBatches(await listImports()); } catch { /* interceptor */ } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  function undo(batch: ImportBatch) {
    confirmDialog({
      message: `Desfazer a importação "${batch.fileName}"? As ${batch.rowCount} compras dela serão removidas.`,
      header: 'Desfazer importação', icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Desfazer', rejectLabel: 'Cancelar', acceptClassName: 'p-button-danger',
      accept: async () => {
        try {
          await deleteImport(batch.id);
          notify({ severity: 'info', summary: 'Importação desfeita', detail: batch.fileName });
          await load();
        } catch { /* interceptor */ }
      },
    });
  }

  if (loading) return <small style={{ color: 'var(--color-text-soft)' }}>Carregando…</small>;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {batches.length === 0 ? (
        <small style={{ color: 'var(--color-text-soft)' }}>Nenhuma importação. Importe o CSV da fatura do Nubank.</small>
      ) : (
        <ImportHistory batches={batches} onUndo={undo} title={null} />
      )}
      <Button label="Importar CSV do Nubank" icon="pi pi-upload" outlined size="small" style={{ alignSelf: 'flex-start' }}
        onClick={() => navigate('/despesas/importar')} />
    </div>
  );
}
