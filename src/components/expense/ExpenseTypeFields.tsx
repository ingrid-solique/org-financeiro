import { InputNumber } from 'primereact/inputnumber';
import { Calendar } from 'primereact/calendar';
import { InstallmentFields } from './InstallmentFields';
import type { ExpenseType } from '../../types';

interface ExpenseTypeFieldsProps {
  type: ExpenseType;
  amount: number | null;
  onAmountChange: (v: number | null) => void;
  date: Date;
  onDateChange: (d: Date) => void;
  dueDay: number | null;
  onDueDayChange: (v: number | null) => void;
  installments: number | null;
  onInstallmentsChange: (v: number | null) => void;
  equalInstallments: boolean;
  onEqualChange: (v: boolean) => void;
  installmentValues: number[];
  onValuesChange: (v: number[]) => void;
}

const AMOUNT_LABEL: Record<ExpenseType, string> = {
  UNIQUE: 'Valor (R$)',
  FIXED: 'Valor mensal (R$)',
  INSTALLMENT: 'Valor total (R$)',
};

/** Campos que mudam conforme o tipo de despesa: valor, data, vencimento e parcelas. */
export function ExpenseTypeFields(p: ExpenseTypeFieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="etf-amount">{AMOUNT_LABEL[p.type]}</label>
        <InputNumber
          id="etf-amount"
          value={p.amount}
          onValueChange={(e) => p.onAmountChange(e.value as number | null)}
          mode="currency" currency="BRL" locale="pt-BR" min={0.01}
          style={{ marginTop: 4 }}
        />
      </div>

      {p.type !== 'FIXED' && (
        <div>
          <label htmlFor="etf-date">Data da compra</label>
          <Calendar
            id="etf-date"
            value={p.date}
            onChange={(e) => e.value instanceof Date && p.onDateChange(e.value)}
            dateFormat="dd/mm/yy"
            showIcon
            maxDate={new Date()}
            style={{ marginTop: 4 }}
          />
        </div>
      )}

      {p.type === 'FIXED' && (
        <div>
          <label htmlFor="etf-dueday">Dia do vencimento</label>
          <InputNumber
            id="etf-dueday"
            value={p.dueDay}
            onValueChange={(e) => p.onDueDayChange(e.value as number | null)}
            min={1} max={28} useGrouping={false}
            style={{ marginTop: 4, maxWidth: 100 }}
          />
        </div>
      )}

      {p.type === 'INSTALLMENT' && (
        <InstallmentFields
          installments={p.installments}
          onInstallmentsChange={p.onInstallmentsChange}
          equalInstallments={p.equalInstallments}
          onEqualChange={p.onEqualChange}
          installmentValues={p.installmentValues}
          onValuesChange={p.onValuesChange}
          baseAmount={p.amount}
        />
      )}
    </>
  );
}
