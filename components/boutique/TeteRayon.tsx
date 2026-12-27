import type { ReactNode } from 'react';
import type { Camp } from '@/lib/camp';
import { Fond } from '../Fond';

export const TeteRayon = ({ titre, texte, camp }: { titre: string; texte: ReactNode; camp: Camp }) => (
  <header className="tete-rayon sous-entete" data-camp={camp}>
    <Fond camp={camp} priorite className="tete-rayon__fond" />
    <div className="cadre tete-rayon__cadre">
      <div>
        <h1>{titre}</h1>
        <p className="accroche">{texte}</p>
      </div>
    </div>
  </header>
);
