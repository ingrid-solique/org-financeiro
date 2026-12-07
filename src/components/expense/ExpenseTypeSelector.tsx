import type { ExpenseType } from '../../types';

interface Option {
  value: ExpenseType;
  label: string;
  description: string;
  icon: string;
}

const OPTIONS: Option[] = [
  { value: 'UNIQUE',      label: 'Única',     description: 'Acontece uma vez', icon: 'pi pi-minus-circle' },
  { value: 'FIXED',       label: 'Fixa',      description: 'Repete todo mês',  icon: 'pi pi-sync' },
  { value: 'INSTALLMENT', label: 'Parcelada', description: 'Divide em parcelas', icon: 'pi pi-credit-card' },
];

interface ExpenseTypeSelectorProps {
  value: ExpenseType;
  onChange: (type: ExpenseType) => void;
}

export function ExpenseTypeSelector({ value, onChange }: ExpenseTypeSelectorProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 4 }}>
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          style={{
            padding: '10px 6px',
            borderRadius: 10,
            border: `2px solid ${value === opt.value ? 'var(--color-primary)' : 'var(--color-border)'}`,
            background: value === opt.value ? 'var(--color-primary-soft)' : 'var(--color-surface)',
            cursor: 'pointer',
            textAlign: 'center',
            transition: 'all .15s',
          }}
        >
          <i className={opt.icon} style={{
            fontSize: 18,
            display: 'block',
            marginBottom: 4,
            color: value === opt.value ? 'var(--color-primary)' : 'var(--color-text-soft)',
          }} />
          <span style={{ fontWeight: 600, fontSize: 13, color: value === opt.value ? 'var(--color-primary)' : 'var(--color-text)' }}>
            {opt.label}
          </span>
          <span style={{ display: 'block', fontSize: 11, color: 'var(--color-text-soft)', marginTop: 2 }}>
            {opt.description}
          </span>
        </button>
      ))}
    </div>
  );
}
