import { useEffect, useState, type CSSProperties } from 'react';
import { InputText } from 'primereact/inputtext';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Calendar } from 'primereact/calendar';
import { formatDate, toIsoDate } from '../utils/format';

interface DateFieldProps {
  id: string;
  value: Date | null;
  /** Recebe só datas completas e válidas; null quando o campo é apagado (e `clearable`). */
  onChange: (date: Date | null) => void;
  minDate?: Date;
  maxDate?: Date;
  placeholder?: string;
  disabled?: boolean;
  /** Permite esvaziar o campo apagando o texto (datas opcionais). */
  clearable?: boolean;
  style?: CSSProperties;
}

const toText = (date: Date | null) => (date ? formatDate(toIsoDate(date)) : '');

/** Mantém só os dígitos (máx. 8) e põe as barras: '3112' -> '31/12', '31122030' -> '31/12/2030'. */
function maskDigits(raw: string): string {
  const d = raw.replace(/\D/g, '').slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}
const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** 'dd/mm/aaaa' -> Date; null se incompleta ou inexistente (ex.: 31/02). */
function parse(text: string): Date | null {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [day, month, year] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
}

/**
 * Campo de data dd/mm/aaaa: digita só os números (as barras entram sozinhas e outros caracteres são
 * ignorados). O calendário abre apenas pelo ícone.
 */
export function DateField({ id, value, onChange, minDate, maxDate, placeholder, disabled, clearable, style }: DateFieldProps) {
  const [text, setText] = useState(toText(value));
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // sincroniza quando o valor muda por fora (ex.: escolha no calendário, reset do formulário)
  useEffect(() => {
    if (parse(text)?.getTime() !== value?.getTime()) { setText(toText(value)); setError(null); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  function outOfRange(date: Date): string | null {
    if (minDate && date < startOfDay(minDate)) return `Use uma data a partir de ${toText(minDate)}.`;
    if (maxDate && date > startOfDay(maxDate)) return `Use uma data até ${toText(maxDate)}.`;
    return null;
  }

  function handleText(next: string) {
    setText(next);
    const digits = next.replace(/\D/g, '');
    if (digits === '') { setError(null); if (clearable) onChange(null); return; }
    if (digits.length < 8) { setError(null); return; }            // ainda digitando
    const date = parse(next);
    const problem = date ? outOfRange(date) : 'Data inválida.';
    setError(problem);
    if (date && !problem) onChange(date);
  }

  /** Ao sair do campo, o texto sempre mostra a data que vale (incompleta ou inválida volta à última válida). */
  function revertIfIncomplete() {
    const date = parse(text);
    if (date && !outOfRange(date)) return;
    if (clearable && text.replace(/\D/g, '') === '') return;
    setText(toText(value));
    setError(null);
  }

  return (
    <div style={style}>
      <div className="p-inputgroup">
        <InputText id={id} value={text} inputMode="numeric" autoComplete="off" maxLength={10}
          placeholder={placeholder ?? 'dd/mm/aaaa'} disabled={disabled} className={error ? 'p-invalid' : undefined}
          aria-invalid={!!error} onChange={(e) => handleText(maskDigits(e.target.value))} onBlur={revertIfIncomplete} />
        <Button type="button" icon="pi pi-calendar" aria-label="Abrir calendário" disabled={disabled}
          onClick={() => setPickerOpen(true)} />
      </div>
      {error && <small style={{ color: 'var(--color-out)', display: 'block', marginTop: 4 }}>{error}</small>}
      <Dialog header="Escolher data" visible={pickerOpen} onHide={() => setPickerOpen(false)} modal dismissableMask
        className="date-picker-dialog"
        style={{ width: 'min(380px, 96vw)' }} contentStyle={{ padding: '0 8px 12px', overflowX: 'hidden' }}>
        <Calendar inline value={value} style={{ width: '100%' }} minDate={minDate} maxDate={maxDate}
          onChange={(e) => {
            if (e.value instanceof Date) { onChange(e.value); setText(toText(e.value)); setError(null); setPickerOpen(false); }
          }} />
      </Dialog>
    </div>
  );
}
