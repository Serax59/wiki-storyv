import { useSyncExternalStore } from 'react';
import { articleDe } from './boutique';

export type Ligne = { nom: string; quantite: number };

const CLE = 'storyv-panier';
const MAX = 10;
const VIDE: Ligne[] = [];
const auditeurs = new Set<() => void>();
let lignes: Ligne[] | undefined;

const valide = (ligne: Ligne) => {
  const article = articleDe(ligne?.nom);
  return article && !article.bientot && Number.isInteger(ligne.quantite) && ligne.quantite > 0 && ligne.quantite <= (article.multiple ? MAX : 1);
};

const relire = () => {
  try {
    const lues: unknown = JSON.parse(localStorage.getItem(CLE) ?? '[]');
    lignes = Array.isArray(lues) ? lues.filter(valide) : VIDE;
  } catch {
    lignes = VIDE;
  }
  return lignes;
};

const prevenir = () => auditeurs.forEach((auditeur) => auditeur());

const ecrire = (suite: Ligne[]) => {
  lignes = suite;
  try {
    localStorage.setItem(CLE, JSON.stringify(suite));
  } catch {}
  prevenir();
};

const suivre = (auditeur: () => void) => {
  const autreOnglet = (event: StorageEvent) => {
    if (event.key !== CLE) return;
    relire();
    auditeur();
  };
  auditeurs.add(auditeur);
  window.addEventListener('storage', autreOnglet);
  return () => {
    auditeurs.delete(auditeur);
    window.removeEventListener('storage', autreOnglet);
  };
};

export const contenuPanier = () => lignes ?? relire();
export const usePanier = () => useSyncExternalStore(suivre, contenuPanier, () => VIDE);

export const changerQuantite = (nom: string, quantite: number) => {
  const autres = contenuPanier().filter((ligne) => ligne.nom !== nom);
  if (quantite < 1) return ecrire(autres);
  const ligne = { nom, quantite: Math.min(quantite, articleDe(nom)?.multiple ? MAX : 1) };
  const place = contenuPanier().findIndex((autre) => autre.nom === nom);
  ecrire(place < 0 ? [...autres, ligne] : autres.toSpliced(place, 0, ligne));
};

export const viderPanier = () => ecrire(VIDE);
