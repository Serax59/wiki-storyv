'use client';

import { useSyncExternalStore } from 'react';
import { withBase } from './site';

export type Etat = 'normal' | 'masque' | 'bientot' | 'epuise';
export type Reglages = { lus: boolean; ouverte: boolean; message: string; annonce: string; vedette: string; articles: Record<string, { etat: Etat; etiquette: string } | undefined> };

const NORMAL: Reglages = { lus: false, ouverte: true, message: '', annonce: '', vedette: '', articles: {} };

let reglages = NORMAL;
let minuteur: ReturnType<typeof setTimeout> | undefined;
let encours: Promise<Reglages> | undefined;
const abonnes = new Set<() => void>();

const lire = async () => {
  const reponse = await fetch(withBase('/api/boutique'), { signal: AbortSignal.timeout(8_000) });
  const recu = (await reponse.json()) as Reglages;
  if (!reponse.ok || typeof recu?.ouverte !== 'boolean' || !recu.articles) throw new Error('Réglages illisibles');
  if (JSON.stringify({ ...recu, lus: true }) !== JSON.stringify(reglages)) {
    reglages = { ...recu, lus: true };
    abonnes.forEach((prevenir) => prevenir());
  }
  return reglages;
};

export const relireReglages = () => (encours ??= lire().finally(() => (encours = undefined)));

const surveiller = () => {
  const programmer = (delai: number) => {
    minuteur = abonnes.size ? setTimeout(surveiller, delai) : undefined;
  };
  if (document.hidden) return programmer(10_000);
  relireReglages().then(() => programmer(60_000), () => programmer(10_000));
};

const suivre = (prevenir: () => void) => {
  abonnes.add(prevenir);
  if (abonnes.size === 1 && !minuteur && !encours) surveiller();
  return () => {
    abonnes.delete(prevenir);
  };
};

export const useReglages = () => useSyncExternalStore(suivre, () => reglages, () => NORMAL);
