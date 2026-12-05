import { Accordion, AccordionTab } from 'primereact/accordion';
import { money } from '../../utils/format';
import type { ImportPreviewRow } from '../../types';

/** Linhas do arquivo que não serão importadas, cada uma com o motivo. */
export function ImportSkippedPanel({ rows }: { rows: ImportPreviewRow[] }) {
  if (rows.length === 0) return null;

  return (
    <Accordion style={{ marginTop: 16 }}>
      <AccordionTab header={`Não serão importadas (${rows.length})`}>
        <div className="row-list" style={{ gap: 8 }}>
          {rows.map((row) => (
            <div key={row.line} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, fontSize: 14 }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {row.description ?? row.title}
                </div>
                <small style={{ color: 'var(--color-text-soft)' }}>
                  Linha {row.line} · {row.statusReason}
                </small>
              </div>
              {row.amount != null && <span style={{ whiteSpace: 'nowrap' }}>{money(row.amount)}</span>}
            </div>
          ))}
        </div>
      </AccordionTab>
    </Accordion>
  );
}
