'use client';

import { usePanier } from '@/lib/panier';
import { Bouton } from '../Bouton';

export const LienPanier = () => {
  const nombre = usePanier().reduce((somme, { quantite }) => somme + quantite, 0);
  return (
    <Bouton href="/boutique/panier/" taille="compact" className="lien-panier" data-camp="vert" aria-label={`Panier, ${nombre} article${nombre > 1 ? 's' : ''}`}>
      Panier
      {nombre > 0 && <b key={nombre}>{nombre > 99 ? '99+' : nombre}</b>}
    </Bouton>
  );
};
