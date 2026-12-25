import { STAFF_API } from '@/lib/site';

const TOKEN_KEY = 'storyv-staff-token';

export type StaffLevel = 'redacteur' | 'editeur' | 'admin';
export type StaffUser = { id: string; name: string; avatar: string | null; level: StaffLevel; categories: string[] };
export type PageSummary = { path: string; title: string; category: string; editable: boolean };
export type PageFile = { path: string; sha: string; text: string };

export class StaffApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export const getToken = () => (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY));
export const setToken = (token: string | null) => (token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY));
export const loginUrl = () => `${STAFF_API}/login`;

const call = async <T,>(method: string, path: string, body?: unknown): Promise<T> => {
  let res: Response;
  try {
    res = await fetch(`${STAFF_API}${path}`, {
      method,
      headers: { authorization: `Bearer ${getToken() ?? ''}`, ...(body ? { 'content-type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new StaffApiError('Le serveur de l’Espace staff ne répond pas. Vérifie ta connexion ou réessaie dans un instant.', 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new StaffApiError(data.error ?? `Erreur ${res.status}`, res.status);
  return data as T;
};

export const staffApi = {
  me: () => call<StaffUser>('GET', '/me'),
  pages: () => call<PageSummary[]>('GET', '/pages'),
  page: (path: string) => call<PageFile>('GET', `/page?path=${encodeURIComponent(path)}`),
  save: (path: string, text: string, sha: string | null) => call<{ sha: string }>('PUT', '/page', { path, text, sha }),
  remove: (path: string, sha: string) => call<{ ok: true }>('DELETE', '/page', { path, sha }),
  image: (type: string, data: string) => call<{ src: string }>('POST', '/image', { type, data }),
};
