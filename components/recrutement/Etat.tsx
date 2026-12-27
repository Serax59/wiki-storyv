'use client';

import { useEffect, useState } from 'react';
import { lireOuverts, type Poste } from '@/lib/postes';

export const Etat = ({ poste }: { poste: Poste }) => {
  const [ouvert, setOuvert] = useState<boolean | null>(null);

  useEffect(() => {
    lireOuverts().then((ouverts) => setOuvert(ouverts.includes(poste)), () => {});
  }, [poste]);

  return (
    <span className="etat-poste" data-ouvert={ouvert ?? undefined}>
      {ouvert === null ? 'Voir le poste' : ouvert ? 'Ouvert' : 'Fermé'}
    </span>
  );
};
