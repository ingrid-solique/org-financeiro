import { useEffect, useRef, useState } from 'react';
import { getDashboard } from '../api/dashboard';
import type { Dashboard, DashboardView } from '../types';

/** Carrega o resumo do mês; ignora respostas atrasadas quando o usuário troca de mês rápido. */
export function useDashboard(month: string, view: DashboardView) {
  const [data, setData] = useState<Dashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const lastRequest = useRef(0);

  useEffect(() => {
    const request = ++lastRequest.current;
    setLoading(true);
    getDashboard(month, view)
      .then((result) => { if (request === lastRequest.current) setData(result); })
      .catch(() => { /* o interceptor já mostrou o erro */ })
      .finally(() => { if (request === lastRequest.current) setLoading(false); });
  }, [month, view]);

  return { data, loading };
}
