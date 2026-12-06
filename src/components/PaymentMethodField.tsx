import { SelectButton } from 'primereact/selectbutton';
import { PAYMENT_ICON, PAYMENT_LABEL } from '../utils/paymentMethods';
import type { PaymentMethod } from '../types';

interface PaymentMethodFieldProps {
  id: string;
  value: PaymentMethod;
  options: PaymentMethod[];
  onChange: (method: PaymentMethod) => void;
}

/** Escolha da forma de pagamento em botões (cabe em 375px com até 4 opções). */
export function PaymentMethodField({ id, value, options, onChange }: PaymentMethodFieldProps) {
  return (
    <div>
      <label id={`${id}-label`} style={{ display: 'block', marginBottom: 4 }}>Forma de pagamento</label>
      <SelectButton
        id={id}
        aria-labelledby={`${id}-label`}
        className="payment-method-field"
        value={value}
        allowEmpty={false}
        options={options.map((m) => ({ value: m, label: PAYMENT_LABEL[m], icon: PAYMENT_ICON[m] }))}
        itemTemplate={(o: { label: string; icon: string }) => (
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
            <i className={o.icon} aria-hidden /> {o.label}
          </span>
        )}
        onChange={(e) => e.value && onChange(e.value as PaymentMethod)}
      />
    </div>
  );
}
