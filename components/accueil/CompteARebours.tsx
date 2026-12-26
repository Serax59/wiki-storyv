'use client';

import { useEffect, useState } from 'react';

const UNITES = [
  ['jours', 86_400_000, Infinity],
  ['heures', 3_600_000, 24],
  ['minutes', 60_000, 60],
  ['secondes', 1000, 60],
] as const;

export const CompteARebours = ({ ouverture }: { ouverture: string }) => {
  const [reste, setReste] = useState<number | null>(null);

  useEffect(() => {
    const actualiser = () => setReste(Math.max(0, new Date(ouverture).getTime() - Date.now()));
    actualiser();
    const minuterie = setInterval(actualiser, 1000);
    return () => clearInterval(minuterie);
  }, [ouverture]);

  if (reste === null) {
    return <time dateTime={ouverture}>{new Date(ouverture).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', timeZone: 'Europe/Paris' })}</time>;
  }
  return (
    <time dateTime={ouverture} className="rebours chiffres">
      {UNITES.map(([nom, duree, modulo]) => (
        <span key={nom}>
          <b>{String(Math.floor(reste / duree) % modulo).padStart(2, '0')}</b> {nom}
        </span>
      ))}
    </time>
  );
};
