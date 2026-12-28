import { STAFF_API } from '@/lib/site';
import type { Frontmatter } from './markdown';

const API = STAFF_API || '/api';

export type StaffLevel = 'lecteur' | 'redacteur' | 'editeur' | 'admin';
export type StaffUser = { id: string; name: string; avatar: string | null; level: StaffLevel; titre: string | null; categories: string[] };
export type StaffState = { ouvert: boolean; parCode?: boolean; connecte: boolean; admin: boolean };
export type PageSummary = { path: string; title: string; category: string; editable: boolean };
export type PageFile = { path: string; sha: string; data: Frontmatter; illisibles: (keyof Frontmatter)[]; body: string };
export type PageDraft = { path: string; sha: string | null; data: Frontmatter; body: string; resume?: string };
export type VersionResume = { commit: string; date: string; auteur: string | null; action: 'creation' | 'modification' | 'restauration' | 'retrait'; resume: string | null };
export type VersionDetail = VersionResume & { data: Frontmatter | null; body: string | null; precedente: { data: Frontmatter; body: string } | null };
export type PageRetiree = { path: string; commit: string; date: string; auteur: string | null };

export class StaffApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export const loginUrl = `${API}/login`;
export const panelUrl = `${API}/panel`;

const call = async <T,>(method: string, path: string, body?: unknown): Promise<T> => {
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      ...(body ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new StaffApiError('Le serveur de l’Espace staff ne répond pas. Vérifie ta connexion ou réessaie dans un instant.', 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok || data === null) throw new StaffApiError(data?.error ?? `L’Espace staff ne répond pas correctement (${res.status}).`, res.status);
  return data as T;
};

export const staffApi = {
  etat: () => call<StaffState>('GET', '/etat').catch((): StaffState => ({ ouvert: false, connecte: false, admin: false })),
  me: () => call<StaffUser>('GET', '/me'),
  code: (pseudo: string) => call<{ demande: string }>('POST', '/code', { pseudo }),
  connexion: (demande: string, code: string) => call<{ ok: true }>('POST', '/connexion', { demande, code }),
  logout: () => call<{ ok: true }>('POST', '/logout', {}),
  pages: () => call<PageSummary[]>('GET', '/pages'),
  page: (path: string) => call<PageFile>('GET', `/page?path=${encodeURIComponent(path)}`),
  save: (draft: PageDraft) => call<{ sha: string }>('PUT', '/page', draft),
  remove: (path: string, sha: string, resume?: string) => call<{ ok: true }>('DELETE', '/page', { path, sha, resume }),
  historique: (path: string, page: number) => call<{ versions: VersionResume[]; suite: boolean }>('GET', `/historique?path=${encodeURIComponent(path)}&page=${page}`),
  version: (path: string, commit: string) => call<VersionDetail>('GET', `/version?path=${encodeURIComponent(path)}&commit=${commit}`),
  restaurer: (path: string, sha: string | null, commit: string) => call<{ sha: string }>('PUT', '/restaurer', { path, sha, commit }),
  retirees: () => call<PageRetiree[]>('GET', '/retirees'),
  image: (data: string) => call<{ src: string }>('POST', '/image', { data }),
};
