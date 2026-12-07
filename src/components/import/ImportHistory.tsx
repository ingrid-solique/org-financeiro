import { Button } from 'primereact/button';
import { money } from '../../utils/format';
import type { ImportBatch } from '../../types';

interface ImportHistoryProps {
  batches: ImportBatch[];
  onUndo: (batch: ImportBatch) => void;
  /** null esconde o título (quando a seção já tem um, como nas Configurações). */
  title?: string | null;
}

function when(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

/** Importações já feitas; permite desfazer uma inteira. */
export function ImportHistory({ batches, onUndo, title = 'Importações anteriores' }: ImportHistoryProps) {
  if (batches.length === 0) return null;

  return (
    <section style={{ marginTop: title ? 28 : 0 }}>
      {title && <h2 style={{ fontSize: 16, margin: '0 0 10px' }}>{title}</h2>}
      <div className="row-list">
        {batches.map((batch) => (
          <div key={batch.id} className="expense-row">
            <div className="info">
              <div className="desc">{batch.fileName}</div>
              <div className="meta">{when(batch.importedAt)} · {batch.rowCount} compras{batch.cardName ? ` · ${batch.cardName}` : ''}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span className="amount">{money(batch.total)}</span>
              <Button
                icon="pi pi-undo"
                text
                rounded
                size="small"
                severity="danger"
                aria-label={`Desfazer importação ${batch.fileName}`}
                onClick={() => onUndo(batch)}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
