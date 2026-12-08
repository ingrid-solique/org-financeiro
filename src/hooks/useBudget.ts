import { useCallback, useEffect, useRef, useState } from 'react';
import { getBudget } from '../api/budgets';
import type { BudgetMonth } from '../types';

/** Orçamento do mês; `replace` usa a resposta das gravações sem buscar de novo. */
export function useBudget(month: string) {
  const [budget, setBudget] = useState<BudgetMonth | null>(null);
  const [loading, setLoading] = useState(true);
  const lastRequest = useRef(0);

  const load = useCallback(async () => {
    const request = ++lastRequest.current;
    setLoading(true);
    try {
      const data = await getBudget(month);
      if (request === lastRequest.current) setBudget(data);
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      if (request === lastRequest.current) setLoading(false);
    }
  }, [month]);

  useEffect(() => { load(); }, [load]);

  const replace = useCallback((data: BudgetMonth) => {
    lastRequest.current++;
    setBudget(data);
    setLoading(false);
  }, []);

  return { budget, loading, replace };
}
