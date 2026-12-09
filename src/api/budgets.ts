import { http } from './http';
import type { BudgetMonth, BudgetSuggestions, ExpenseKind, UncategorizedItem } from '../types';

/** Orçado x gasto de cada categoria no mês (visão de caixa). */
export async function getBudget(month: string): Promise<BudgetMonth> {
  const { data } = await http.get<BudgetMonth>('/budgets', { params: { month } });
  return data;
}

/** Valor da categoria do mês em diante, ou só no mês. Zero remove. Devolve o mês atualizado. */
export async function setBudget(
  categoryId: number, month: string, amount: number, onlyThisMonth: boolean,
): Promise<BudgetMonth> {
  const { data } = await http.put<BudgetMonth>(`/budgets/categories/${categoryId}`,
    { amount, onlyThisMonth }, { params: { month } });
  return data;
}

/** Média dos 3 meses anteriores por categoria. Não grava nada. */
export async function getBudgetSuggestions(month: string): Promise<BudgetSuggestions> {
  const { data } = await http.get<BudgetSuggestions>('/budgets/suggestions', { params: { month } });
  return data;
}

/** Grava vários valores do mês em diante. */
export async function applyBudget(
  month: string, items: { categoryId: number; amount: number }[],
): Promise<BudgetMonth> {
  const { data } = await http.post<BudgetMonth>('/budgets/apply', { items }, { params: { month } });
  return data;
}

/** Despesas sem categoria que entram no caixa do mês. */
export async function getUncategorized(month: string): Promise<UncategorizedItem[]> {
  const { data } = await http.get<UncategorizedItem[]>('/budgets/uncategorized', { params: { month } });
  return data;
}

/** Categoriza várias despesas; devolve o orçamento do mês atualizado. */
export async function categorizeExpenses(
  month: string, items: { kind: ExpenseKind; id: number; categoryId: number }[],
): Promise<BudgetMonth> {
  const { data } = await http.post<BudgetMonth>('/budgets/uncategorized/categorize', { items }, { params: { month } });
  return data;
}
