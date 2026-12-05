import { useCallback, useEffect, useState } from 'react';
import { getPortfolio } from '../api/investments';
import type { Portfolio } from '../types';

/** Carrega a carteira (já calculada pelo servidor). */
export function usePortfolio() {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setPortfolio(await getPortfolio());
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { portfolio, loading, refresh: load };
}
