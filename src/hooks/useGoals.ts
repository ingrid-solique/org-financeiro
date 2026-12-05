import { useCallback, useEffect, useState } from 'react';
import { listGoals } from '../api/goals';
import type { Goal } from '../types';

/** Carrega as metas (progresso e conferência de prazo já calculados pelo servidor). */
export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setGoals(await listGoals());
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  return { goals, loading, refresh: load };
}
