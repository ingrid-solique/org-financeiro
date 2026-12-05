import { useCallback, useEffect, useState } from 'react';
import type { RegistryApi } from '../api/registries';
import type { RegistryItem } from '../types';

/** Carrega um cadastro (titulares ou bancos); `enabled` evita buscar enquanto a tela está fechada. */
export function useRegistry(api: RegistryApi, enabled = true) {
  const [items, setItems] = useState<RegistryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setItems(await api.list());
    } catch {
      /* o interceptor já mostrou o erro */
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => { if (enabled) load(); }, [enabled, load]);

  return { items, loading, refresh: load };
}
