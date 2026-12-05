import { useCallback, useEffect, useRef, useState } from 'react';
import { getExpenseList } from '../api/expenseList';
import { listCategories } from '../api/categories';
import { getSettings } from '../api/settings';
import type { Category, ExpenseList, Settings } from '../types';

/** Carrega a lista única do mês + categorias + configurações da fatura. */
export function useExpenseList(month: string) {
  const [list, setList] = useState<ExpenseList | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const lastRequest = useRef(0);

  const load = useCallback(async (showLoading: boolean) => {
    const request = ++lastRequest.current;
    if (showLoading) setLoading(true);
    try {
      const [items, cats, cfg] = await Promise.all([
        getExpenseList(month),
        listCategories(),
        getSettings(),
      ]);
      if (request !== lastRequest.current) return; // resposta de um mês já trocado
      setList(items);
      setCategories(cats);
      setSettings(cfg);
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      if (request === lastRequest.current) setLoading(false);
    }
  }, [month]);

  useEffect(() => { load(true); }, [load]);

  const refresh = useCallback(() => load(false), [load]);

  return { list, categories, settings, loading, refresh };
}
