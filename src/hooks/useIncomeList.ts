import { useCallback, useEffect, useRef, useState } from 'react';
import { getIncomeList } from '../api/incomes';
import type { IncomeList } from '../types';

/** Carrega as receitas do mês, já ordenadas pelo servidor. */
export function useIncomeList(month: string) {
  const [list, setList] = useState<IncomeList | null>(null);
  const [loading, setLoading] = useState(true);
  const lastRequest = useRef(0);

  const load = useCallback(async (showLoading: boolean) => {
    const request = ++lastRequest.current;
    if (showLoading) setLoading(true);
    try {
      const incomes = await getIncomeList(month);
      if (request !== lastRequest.current) return; // resposta de um mês já trocado
      setList(incomes);
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      if (request === lastRequest.current) setLoading(false);
    }
  }, [month]);

  useEffect(() => { load(true); }, [load]);

  const refresh = useCallback(() => load(false), [load]);

  return { list, loading, refresh };
}
