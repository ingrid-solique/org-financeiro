import { http } from './http';
import type { RegistryItem } from '../types';

/** CRUD de um cadastro com só o nome (titulares, bancos). */
export interface RegistryApi {
  list: () => Promise<RegistryItem[]>;
  create: (name: string) => Promise<RegistryItem>;
  update: (id: number, name: string) => Promise<RegistryItem>;
  remove: (id: number) => Promise<void>;
}

function registryApi(path: string): RegistryApi {
  return {
    list: async () => (await http.get<RegistryItem[]>(path)).data,
    create: async (name) => (await http.post<RegistryItem>(path, { name })).data,
    update: async (id, name) => (await http.put<RegistryItem>(`${path}/${id}`, { name })).data,
    remove: async (id) => { await http.delete(`${path}/${id}`); },
  };
}

export const holdersApi = registryApi('/holders');
export const banksApi = registryApi('/banks');
