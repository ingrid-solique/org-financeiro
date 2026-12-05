import { useEffect, useState } from 'react';
import { InputMask } from 'primereact/inputmask';
import { displayToMonth, monthToDisplay } from '../utils/format';

interface PaymentMonthFieldProps {
  id: string;
  label: string;
  /** Dia de fechamento, usado no texto de ajuda padrão. */
  closingDay?: number;
  /** Substitui o texto de ajuda padrão. */
  hint?: string;
  /** Valor interno no formato YYYY-MM ('' quando incompleto/inválido). */
  value: string;
  onChange: (yearMonth: string) => void;
}

/** Campo de mês de pagamento: o usuário digita MM/AAAA, a API recebe YYYY-MM. */
export function PaymentMonthField({ id, label, closingDay, hint, value, onChange }: PaymentMonthFieldProps) {
  const [text, setText] = useState(monthToDisplay(value));

  // sincroniza quando o valor muda por fora (ex.: recálculo pela data da compra)
  useEffect(() => {
    if ((displayToMonth(text) ?? '') !== value) setText(monthToDisplay(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const invalid = text.replace(/[_/]/g, '') !== '' && !displayToMonth(text);

  return (
    <div>
      <label htmlFor={id} style={{ display: 'block', marginBottom: 2 }}>{label}</label>
      <p style={{ fontSize: 12, color: 'var(--color-text-soft)', margin: '0 0 4px' }}>
        {hint ?? `Calculado pelo fechamento (dia ${closingDay}). Ajuste se necessário.`}
      </p>
      <InputMask
        id={id}
        mask="99/9999"
        placeholder="MM/AAAA"
        value={text}
        onChange={(e) => {
          const next = e.value ?? '';
          setText(next);
          onChange(displayToMonth(next) ?? '');
        }}
        className={invalid ? 'p-invalid' : undefined}
        style={{ maxWidth: 130 }}
      />
      {invalid && (
        <small style={{ color: 'var(--color-out)', display: 'block', marginTop: 4 }}>
          Use o formato MM/AAAA, ex: 01/2027
        </small>
      )}
    </div>
  );
}
