import axios from 'axios';
import { notify } from '../components/ToastHost';

export const http = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.message ??
      error.message ??
      'Erro inesperado. Tente novamente.';
    notify({ severity: 'error', summary: 'Erro', detail: message });
    return Promise.reject(error);
  },
);

export function apiError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message ?? error.message;
  }
  return 'Erro inesperado.';
}
