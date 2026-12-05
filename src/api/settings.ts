import { http } from './http';
import type { Settings } from '../types';

export async function getSettings(): Promise<Settings> {
  const { data } = await http.get<Settings>('/settings');
  return data;
}

export async function updateSettings(settings: Settings): Promise<Settings> {
  const { data } = await http.put<Settings>('/settings', settings);
  return data;
}
