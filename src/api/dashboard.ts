import { http } from './http';
import type { Dashboard, DashboardView } from '../types';

export async function getDashboard(month: string, view: DashboardView): Promise<Dashboard> {
  const { data } = await http.get<Dashboard>('/dashboard', { params: { month, view } });
  return data;
}
