import { money } from '../../utils/format';
import type { MonthlySuggestion } from '../../utils/goals';

/** Caixa do aporte mensal sugerido (cartão da meta e formulário). */
export function MonthlySuggestionBox({ suggestion }: { suggestion: MonthlySuggestion }) {
  return (
    <div role="status" style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--color-primary-soft)', fontSize: 14 }}>
      Aporte sugerido: <strong>{money(suggestion.amount)} por mês</strong>
      <small style={{ display: 'block', color: 'var(--color-text-soft)', marginTop: 2 }}>
        {suggestion.count === 1 ? '1 aporte' : `${suggestion.count} aportes mensais`} até o prazo, sem contar rendimento.
      </small>
    </div>
  );
}
