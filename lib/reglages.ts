'use client';

import { useSyncExternalStore } from 'react';
import { withBase } from './site';

export type Etat = 'normal' | 'masque' | 'bientot' | 'epuise';
export type Reglages = { ouverte: boolean; message: string; annonce: string; vedette: string; articles: Record<string, { etat: Etat; etiquette: string } | undefined> };

const NORMAL: Reglages = { ouverte: true, message: '', annonce: '', vedette: '', articles: {} };

let reglages = NORMAL;
let demande = false;
const abonnes = new Set<() => void>();

const lire = async () => {
  const reponse = await fetch(withBase('/api/boutique'), { signal: AbortSignal.timeout(8_000) });
  const recu = (await reponse.json()) as Reglages;
  if (!reponse.ok || typeof recu?.ouverte !== 'boolean' || !recu.articles) return;
  reglages = recu;
  abonnes.forEach((prevenir) => prevenir());
};

const suivre = (prevenir: () => void) => {
  abonnes.add(prevenir);
  if (!demande) {
    demande = true;
    lire().catch(() => {});
  }
  return () => {
    abonnes.delete(prevenir);
  };
};

export const useReglages = () => useSyncExternalStore(suivre, () => reglages, () => NORMAL);
