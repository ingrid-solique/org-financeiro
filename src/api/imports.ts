import { http } from './http';
import type { ConfirmImportRow, ImportBatch, ImportPreview, ImportResult } from '../types';

/** Lê o CSV no servidor e devolve a pré-visualização. Não grava nada. */
export async function previewNubankCsv(file: File): Promise<ImportPreview> {
  const form = new FormData();
  form.append('file', file);
  const { data } = await http.post<ImportPreview>('/imports/nubank/preview', form);
  return data;
}

export async function confirmImport(fileName: string, rows: ConfirmImportRow[]): Promise<ImportResult> {
  const { data } = await http.post<ImportResult>('/imports/nubank/confirm', { fileName, rows });
  return data;
}

export async function listImports(): Promise<ImportBatch[]> {
  const { data } = await http.get<ImportBatch[]>('/imports');
  return data;
}

export async function deleteImport(id: number): Promise<void> {
  await http.delete(`/imports/${id}`);
}
