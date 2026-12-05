import { http } from './http';
import type { Category } from '../types';

export async function listCategories(): Promise<Category[]> {
  const { data } = await http.get<Category[]>('/categories');
  return data;
}

export async function createCategory(name: string, color: string): Promise<Category> {
  const { data } = await http.post<Category>('/categories', { name, color });
  return data;
}
