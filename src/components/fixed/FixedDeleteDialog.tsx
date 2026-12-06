import { useEffect, useState } from 'react';
import { Dialog } from 'primereact/dialog';
import { RadioButton } from 'primereact/radiobutton';
import { Button } from 'primereact/button';
import { monthNameSlashYear } from '../../utils/format';
import type { FixedDeleteScope, FixedExpenseInstance } from '../../types';

interface FixedDeleteDialogProps {
  /** Ocorrência escolhida na lista; null = fechado. */
  instance: FixedExpenseInstance | null;
  /** Mês da ocorrência ('YYYY-MM'). */
  month: string;
  onHide: () => void;
  onConfirm: (instance: FixedExpenseInstance, scope: FixedDeleteScope) => Promise<void>;
}

function options(month: string): { value: FixedDeleteScope; label: string; hint: string }[] {
  const m = monthNameSlashYear(month);
  return [
    { value: 'OCCURRENCE', label: `Só a de ${m}`, hint: 'Os outros meses continuam.' },
    { value: 'FOLLOWING', label: `De ${m} em diante`, hint: 'Encerra a despesa. Os meses anteriores ficam no histórico.' },
    { value: 'ALL', label: 'Todo o histórico', hint: 'Apaga a despesa e todos os meses, inclusive os pagos.' },
  ];
}

/** Pergunta o alcance da exclusão de uma despesa fixa. */
export function FixedDeleteDialog({ instance, month, onHide, onConfirm }: FixedDeleteDialogProps) {
  const [scope, setScope] = useState<FixedDeleteScope>('OCCURRENCE');
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (instance) setScope('OCCURRENCE'); }, [instance]);

  if (!instance) return null;
  const current = instance;

  async function confirm() {
    setSaving(true);
    try {
      await onConfirm(current, scope);
      onHide();
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog header={`Excluir "${current.description}"`} visible onHide={onHide} modal style={{ width: 'min(440px, 96vw)' }}
      footer={<>
        <Button label="Cancelar" text onClick={onHide} />
        <Button label="Excluir" severity="danger" loading={saving} onClick={confirm} />
      </>}>
      <div role="radiogroup" aria-label="O que excluir" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        <p style={{ margin: '0 0 8px', color: 'var(--color-text-soft)' }}>O que você quer excluir?</p>
        {options(month).map((o) => (
          <label key={o.value} htmlFor={`del-${o.value}`}
            style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 4px', minHeight: 44, cursor: 'pointer' }}>
            <RadioButton inputId={`del-${o.value}`} name="fixed-delete-scope" value={o.value}
              checked={scope === o.value} onChange={() => setScope(o.value)} />
            <span>
              <span style={{ fontWeight: 600, display: 'block' }}>{o.label}</span>
              <small style={{ color: o.value === 'ALL' ? 'var(--color-out)' : 'var(--color-text-soft)' }}>{o.hint}</small>
            </span>
          </label>
        ))}
      </div>
    </Dialog>
  );
}
