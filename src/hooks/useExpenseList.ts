import { useCallback, useEffect, useRef, useState } from 'react';
import { getExpenseList } from '../api/expenseList';
import { listCategories } from '../api/categories';
import { listCards } from '../api/cards';
import type { Category, CreditCard, ExpenseList } from '../types';

/** Carrega a lista única do mês + categorias + cartões (fechamento e vencimento de cada fatura). */
export function useExpenseList(month: string) {
  const [list, setList] = useState<ExpenseList | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [cards, setCards] = useState<CreditCard[]>([]);
  const [loading, setLoading] = useState(true);
  const lastRequest = useRef(0);

  const load = useCallback(async (showLoading: boolean) => {
    const request = ++lastRequest.current;
    if (showLoading) setLoading(true);
    try {
      const [items, cats, cardList] = await Promise.all([getExpenseList(month), listCategories(), listCards()]);
      if (request !== lastRequest.current) return; // resposta de um mês já trocado
      setList(items);
      setCategories(cats);
      setCards(cardList);
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      if (request === lastRequest.current) setLoading(false);
    }
  }, [month]);

  useEffect(() => { load(true); }, [load]);

  const refresh = useCallback(() => load(false), [load]);
  return { list, categories, cards, loading, refresh };
}
