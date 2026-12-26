'use client';

import { useState } from 'react';
import type { Entree } from '@/lib/registre';
import { Traces } from './Traces';

const TOUT = 'Tout';
const PAR_PAGE = 20;

export const Registre = ({ entrees }: { entrees: Entree[] }) => {
  const [filtre, setFiltre] = useState(TOUT);
  const [limite, setLimite] = useState(PAR_PAGE);
  const categories = [...new Set(entrees.flatMap(({ pages }) => pages.map(({ categorie }) => categorie)))].filter(Boolean);
  const retenues =
    filtre === TOUT ? entrees : entrees.map((entree) => ({ ...entree, pages: entree.pages.filter(({ categorie }) => categorie === filtre) })).filter(({ pages }) => pages.length > 0);

  return (
    <>
      {categories.length > 1 && (
        <div className="filtres" role="group" aria-label="Filtrer par catégorie">
          {[TOUT, ...categories].map((nom) => (
            <button
              key={nom}
              type="button"
              aria-pressed={filtre === nom}
              onClick={() => {
                setFiltre(nom);
                setLimite(PAR_PAGE);
              }}
            >
              {nom}
              <span className="entailles" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
      <Traces entrees={retenues.slice(0, limite)} />
      {retenues.length > limite && (
        <button type="button" className="bouton bouton--secondaire traces__suite" onClick={() => setLimite(limite + PAR_PAGE)}>
          Modifications plus anciennes
        </button>
      )}
    </>
  );
};
