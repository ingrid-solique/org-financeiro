import { http } from './http';
import type { AllocationValues, Goal, GoalValues } from '../types';

export async function listGoals(): Promise<Goal[]> {
  const { data } = await http.get<Goal[]>('/goals');
  return data;
}

export async function createGoal(values: GoalValues): Promise<Goal> {
  const { data } = await http.post<Goal>('/goals', values);
  return data;
}

export async function updateGoal(id: number, values: GoalValues): Promise<Goal> {
  const { data } = await http.put<Goal>(`/goals/${id}`, values);
  return data;
}

export async function deleteGoal(id: number): Promise<void> {
  await http.delete(`/goals/${id}`);
}

/** Define os títulos da meta de uma vez (substitui os vínculos atuais; lista vazia desvincula tudo). */
export async function saveAllocations(id: number, allocations: AllocationValues[]): Promise<Goal> {
  const { data } = await http.put<Goal>(`/goals/${id}/allocations`, { allocations });
  return data;
}
