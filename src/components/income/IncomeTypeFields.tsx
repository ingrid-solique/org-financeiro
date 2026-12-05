import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { InputNumber } from 'primereact/inputnumber';
import { PaymentMonthField } from '../PaymentMonthField';
import type { IncomeType } from '../../types';

interface IncomeTypeFieldsProps {
  type: IncomeType;
  editing: boolean;
  date: Date;
  onDateChange: (date: Date) => void;
  received: boolean;
  canReceive: boolean;
  onReceivedChange: (received: boolean) => void;
  dayOfMonth: number | null;
  onDayChange: (day: number | null) => void;
  startMonth: string;
  onStartMonthChange: (month: string) => void;
}

/** Campos que mudam conforme a receita é única (data, recebida) ou recorrente (dia, mês inicial). */
export function IncomeTypeFields(p: IncomeTypeFieldsProps) {
  if (p.type === 'UNIQUE') {
    return (
      <>
        <div>
          <label htmlFor="inc-date">Data</label>
          <Calendar id="inc-date" value={p.date} dateFormat="dd/mm/yy" showIcon style={{ marginTop: 4 }}
            onChange={(e) => e.value instanceof Date && p.onDateChange(e.value)} />
        </div>
        {!p.editing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Checkbox inputId="inc-received" checked={p.received && p.canReceive} disabled={!p.canReceive}
              onChange={(e) => p.onReceivedChange(!!e.checked)} />
            <label htmlFor="inc-received" style={{ margin: 0 }}>
              Já recebida{!p.canReceive && ' (data futura: fica como a receber)'}
            </label>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <div>
        <label htmlFor="inc-day">Dia do mês em que cai</label>
        <InputNumber id="inc-day" value={p.dayOfMonth} min={1} max={28} useGrouping={false}
          style={{ marginTop: 4, maxWidth: 100 }}
          onValueChange={(e) => p.onDayChange(e.value as number | null)} />
      </div>
      {p.editing ? (
        <small style={{ color: 'var(--color-text-soft)' }}>
          A alteração vale para este mês e os próximos que ainda não foram recebidos.
        </small>
      ) : (
        <PaymentMonthField id="inc-start" label="Começa em" value={p.startMonth}
          hint="Primeiro mês em que a receita vale." onChange={p.onStartMonthChange} />
      )}
    </>
  );
}
