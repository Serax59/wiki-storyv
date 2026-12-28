'use client';

import type { ReactNode } from 'react';
import { useReglages } from '@/lib/reglages';

export const Annonce = () => {
  const { ouverte, message, annonce } = useReglages();
  const texte = ouverte ? annonce : message || 'La boutique est en pause, les achats reviennent bientôt.';
  if (!texte) return null;
  return (
    <p className="reglage-annonce" role="status">
      {texte}
    </p>
  );
};

export const Rangee = ({ nom, className, children }: { nom: string; className?: string; children: ReactNode }) => {
  const reglage = useReglages().articles[nom];
  if (reglage?.etat === 'masque') return null;
  return (
    <li className={className}>
      {reglage?.etiquette && <p className="reglage-etiquette">{reglage.etiquette}</p>}
      {children}
    </li>
  );
};
