const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

export function money(value: number): string {
  return brl.format(value);
}

export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR');
}

/** Mês atual no formato YYYY-MM */
export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  const label = date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

const pct = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 2.4 -> '2,40%' */
export function percent(value: number): string {
  return `${pct.format(value)}%`;
}

/** Com sinal explícito para ganhos: +R$ 120,00 / -R$ 1,00 */
export function signedMoney(value: number): string {
  return `${value > 0 ? '+' : ''}${money(value)}`;
}

/** Cor semântica: verde ganha, vermelho perde, neutro zero. */
export function yieldColor(value: number): string {
  if (value > 0) return 'var(--color-in)';
  if (value < 0) return 'var(--color-out)';
  return 'var(--color-text-soft)';
}

/** Date local -> 'YYYY-MM-DD' (sem passar por UTC). */
export function toIsoDate(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** 'YYYY-MM-DD' -> Date local. */
export function fromIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** Mês vindo da URL (?month=YYYY-MM); vazio ou inválido cai no mês atual. */
export function monthFromParam(param: string | null): string {
  return param && /^\d{4}-(0[1-9]|1[0-2])$/.test(param) ? param : currentMonth();
}

/** '2026-12' -> 'dezembro/2026' (para usar no meio de frases) */
export function monthNameSlashYear(ym: string): string {
  const [y, m] = ym.split('-').map(Number);
  const name = new Date(y, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long' });
  return `${name}/${y}`;
}

/** '2026-12' -> '12/2026' (exibição) */
export function monthToDisplay(ym: string): string {
  const [y, m] = ym.split('-');
  return y && m ? `${m}/${y}` : '';
}

/** '12/2026' -> '2026-12'; retorna null se incompleto ou inválido */
export function displayToMonth(text: string): string | null {
  const match = /^(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const month = Number(match[1]);
  const year = Number(match[2]);
  if (month < 1 || month > 12 || year < 2000 || year > 2200) return null;
  return `${match[2]}-${match[1]}`;
}

export function shiftMonth(ym: string, delta: number): string {
  const [y, m] = ym.split('-').map(Number);
  const date = new Date(y, m - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}
