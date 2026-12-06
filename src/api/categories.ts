import { http } from './http';
import type { Category } from '../types';

export async function listCategories(): Promise<Category[]> {
  const { data } = await http.get<Category[]>('/categories');
  return data;
}

export async function createCategory(name: string, color: string, description = ''): Promise<Category> {
  const { data } = await http.post<Category>('/categories', { name, color, description });
  return data;
}

/** `description` vazia apaga a descrição atual. */
export async function updateCategory(id: number, name: string, color: string, description: string): Promise<Category> {
  const { data } = await http.put<Category>(`/categories/${id}`, { name, color, description });
  return data;
}

/** As despesas que usavam a categoria ficam sem categoria. */
export async function deleteCategory(id: number): Promise<void> {
  await http.delete(`/categories/${id}`);
}
