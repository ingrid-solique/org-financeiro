import { http } from './http';
import type {
  CreateInvestmentValues, Investment, InvestmentTermsValues, Movement, MovementValues, Portfolio,
} from '../types';

export async function getPortfolio(): Promise<Portfolio> {
  const { data } = await http.get<Portfolio>('/investments');
  return data;
}

/** Cadastra o título já com o aporte inicial. */
export async function createInvestment(values: CreateInvestmentValues): Promise<Investment> {
  const { data } = await http.post<Investment>('/investments', values);
  return data;
}

/** Edita só as condições do título; valores mudam por movimentações. */
export async function updateInvestment(id: number, values: InvestmentTermsValues): Promise<Investment> {
  const { data } = await http.put<Investment>(`/investments/${id}`, values);
  return data;
}

export async function deleteInvestment(id: number): Promise<void> {
  await http.delete(`/investments/${id}`);
}

export async function listMovements(id: number): Promise<Movement[]> {
  const { data } = await http.get<Movement[]>(`/investments/${id}/movements`);
  return data;
}

export async function addMovement(id: number, values: MovementValues): Promise<Movement> {
  const { data } = await http.post<Movement>(`/investments/${id}/movements`, values);
  return data;
}

export async function deleteMovement(id: number, movementId: number): Promise<void> {
  await http.delete(`/investments/${id}/movements/${movementId}`);
}
