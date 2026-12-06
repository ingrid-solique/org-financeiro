import { useState } from 'react';
import { Calendar } from 'primereact/calendar';
import { Checkbox } from 'primereact/checkbox';
import { Button } from 'primereact/button';
import { PaymentMonthField } from '../PaymentMonthField';
import { monthNameSlashYear } from '../../utils/format';
import type { ExpenseType, PaymentMethod } from '../../types';

interface PaymentFieldsProps {
  type: ExpenseType;
  method: PaymentMethod;
  date: Date;
  onDateChange: (d: Date) => void;
  paid: boolean;
  onPaidChange: (v: boolean) => void;
  firstDue: Date;
  onFirstDueChange: (d: Date) => void;
  paymentMonth: string;
  onPaymentMonthChange: (ym: string) => void;
  closingDay: number;
}

const FIELD = { marginTop: 4 } as const;
const SOFT = { fontSize: 13, color: 'var(--color-text-soft)' } as const;

function endOfToday() {
  const d = new Date();
  d.setHours(23, 59, 59, 999);
  return d;
}

/**
 * Campos que dependem da forma de pagamento. Cartão: data da compra e fatura calculada (ajustável).
 * Dinheiro/Pix: data do pagamento, que pode ser futura, e "já paga". Crediário: compra e 1º vencimento.
 */
export function PaymentFields(p: PaymentFieldsProps) {
  const [adjustInvoice, setAdjustInvoice] = useState(false);
  if (p.type === 'FIXED') return null;

  const isCard = p.method === 'CREDIT_CARD';
  const isStoreCredit = p.method === 'STORE_CREDIT';
  const future = p.date > endOfToday();

  return (
    <>
      <div>
        <label htmlFor="pf-date">{isCard || isStoreCredit ? 'Data da compra' : 'Data do pagamento'}</label>
        <Calendar id="pf-date" value={p.date} dateFormat="dd/mm/yy" showIcon style={FIELD}
          maxDate={isCard || isStoreCredit ? new Date() : undefined}
          onChange={(e) => e.value instanceof Date && p.onDateChange(e.value)} />
      </div>

      {!isCard && !isStoreCredit && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}>
          <Checkbox inputId="pf-paid" checked={p.paid && !future} disabled={future}
            onChange={(e) => p.onPaidChange(!!e.checked)} />
          <label htmlFor="pf-paid" style={{ margin: 0 }}>Já paga</label>
          {future && <small style={SOFT}>· fica pendente até a data</small>}
        </div>
      )}

      {isStoreCredit && (
        <div>
          <label htmlFor="pf-first-due">Vencimento da 1ª parcela</label>
          <Calendar id="pf-first-due" value={p.firstDue} dateFormat="dd/mm/yy" showIcon style={FIELD} minDate={p.date}
            onChange={(e) => e.value instanceof Date && p.onFirstDueChange(e.value)} />
          <small style={SOFT}>As demais vencem no mesmo dia, mês a mês.</small>
        </div>
      )}

      {isCard && (adjustInvoice ? (
        <PaymentMonthField id="pf-invoice" closingDay={p.closingDay}
          label={`Mês da fatura${p.type === 'INSTALLMENT' ? ' (1ª parcela)' : ''}`}
          value={p.paymentMonth} onChange={p.onPaymentMonthChange} />
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
          <span style={SOFT}>
            {p.paymentMonth ? `Entra na fatura de ${monthNameSlashYear(p.paymentMonth)}` : 'Fatura calculada pela data'}
          </span>
          <Button label="Ajustar" link size="small" style={{ width: 'auto', padding: '4px 6px' }}
            onClick={() => setAdjustInvoice(true)} />
        </div>
      ))}
    </>
  );
}
