import type { Category } from '../types';

/** Ordem alfabética em pt-BR, sem diferenciar acentos nem maiúsculas. */
export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR', { sensitivity: 'base' }));
}
