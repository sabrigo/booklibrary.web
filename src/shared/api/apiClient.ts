import { parseApiError } from './problemDetails';

const BASE = '/api';

async function fetchJson<T>(
  path: string,
  options: RequestInit = {},
  signal?: AbortSignal
): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...options,
    signal,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw await parseApiError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return await response.json() as Promise<T>;
}

export const apiClient = {
  get: <T>(path: string, signal?: AbortSignal) =>
    fetchJson<T>(path, { method: 'GET' }, signal),

  post: <T>(path: string, body?: unknown) =>
    fetchJson<T>(path, {
      method: 'POST',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),

  put: <T>(path: string, body: unknown) =>
    fetchJson<T>(path, { method: 'PUT', body: JSON.stringify(body) }),

  delete: <T>(path: string) =>
    fetchJson<T>(path, { method: 'DELETE' }),
};
