'use client';

import { useEffect, useRef, useState } from 'react';
import type { Camp } from '@/lib/camp';
import { Icone } from '../Icone';
import { Lien } from '../Lien';

export type Groupe = { titre: string; camp: Camp; pages: { href: string; nom: string; camp: Camp }[] };

let gardes: string[] = [];

export const Plan = ({ groupes, page }: { groupes: Groupe[]; page: string }) => {
  const ici = groupes.find(({ pages }) => pages.some(({ href }) => href === page))!.titre;
  const [ouverts, setOuverts] = useState(() => [...new Set([...gardes, ici])]);
  const depart = useRef(ouverts);
  const tout = ouverts.length === groupes.length;

  useEffect(() => {
    if (ouverts !== depart.current) gardes = ouverts;
  }, [ouverts]);

  const suivre = (titre: string, ouvert: boolean) =>
    setOuverts((avant) => (avant.includes(titre) === ouvert ? avant : ouvert ? [...avant, titre] : avant.filter((autre) => autre !== titre)));

  return (
    <nav className="plan" aria-labelledby="titre-plan">
      <div className="plan__cadre">
        <div className="plan__tete">
          <h2 id="titre-plan">Toutes les pages</h2>
          <button type="button" className="plan__tout" onClick={() => setOuverts(tout ? [] : groupes.map(({ titre }) => titre))}>
            {tout ? 'Tout fermer' : 'Tout ouvrir'} <Icone nom={tout ? 'minus' : 'plus'} />
          </button>
        </div>
        {groupes.map(({ titre, camp, pages }) => (
          <details key={titre} data-camp={camp} open={ouverts.includes(titre)} onToggle={(e) => suivre(titre, e.currentTarget.open)}>
            <summary data-ici={titre === ici || undefined}>
              <span className="entailles" aria-hidden="true" />
              {titre} <Icone nom="chevron-down" />
            </summary>
            <ul className="sommaire__liste">
              {pages.map(({ href, nom, camp: teinte }) => (
                <li key={href} data-camp={teinte}>
                  <Lien href={href} scroll={false} aria-current={href === page ? 'page' : undefined}>
                    <span className="entailles" aria-hidden="true" />
                    {nom}
                  </Lien>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </nav>
  );
};
