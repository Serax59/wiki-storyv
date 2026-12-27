'use client';

import { useEffect, useState } from 'react';
import { enEuros, JETON_TEBEX, type Article } from '@/lib/boutique';
import { changerQuantite, usePanier } from '@/lib/panier';
import { chercherPaquet, type Paquet } from '@/lib/tebex';
import { Bouton } from '../Bouton';

export const usePaquet = (nom: string) => {
  const [paquet, setPaquet] = useState<Paquet | null>();
  useEffect(() => {
    if (JETON_TEBEX) chercherPaquet(nom).then((trouve) => setPaquet(trouve ?? null), () => {});
  }, [nom]);
  return paquet;
};

export const Prix = ({ nom, euros }: { nom: string; euros: number }) => {
  const paquet = usePaquet(nom);
  return <span className="prix">{paquet ? enEuros(paquet.total_price, paquet.currency) : enEuros(euros)}</span>;
};

type Props = { article: Pick<Article, 'nom' | 'bientot'>; fort?: boolean };

export const Ajouter = ({ article: { nom, bientot }, fort = false }: Props) => {
  const present = usePanier().some((ligne) => ligne.nom === nom);
  const absent = usePaquet(nom) === null;
  const taille = fort ? undefined : 'compact';

  if (bientot || absent) return <span className="bientot">Bientôt</span>;
  if (present) {
    return (
      <Bouton href="/boutique/panier/" variante="secondaire" taille={taille} icone="check" className="ajoute" aria-label={`${nom} est dans le panier, voir le panier`}>
        Au panier
      </Bouton>
    );
  }
  return (
    <Bouton variante={fort ? 'principal' : 'secondaire'} taille={taille} aria-label={`Ajouter ${nom} au panier`} onClick={() => changerQuantite(nom, 1)}>
      Ajouter
    </Bouton>
  );
};
