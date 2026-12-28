'use client';

import { useState } from 'react';
import type { Article } from '@/lib/boutique';
import { useReglages } from '@/lib/reglages';
import { Carte } from './Carte';
import { Fiche } from './Fiche';

type Props = { articles: Article[]; livraison?: string; complet?: boolean };

const TRIS = {
  choix: { nom: 'Sélection', ordre: () => 0 },
  bas: { nom: 'Moins cher', ordre: (a: Article, b: Article) => a.euros - b.euros },
  haut: { nom: 'Plus cher', ordre: (a: Article, b: Article) => b.euros - a.euros },
};

export const Etal = ({ articles, livraison, complet = false }: Props) => {
  const [tri, setTri] = useState<keyof typeof TRIS>('choix');
  const [ouvert, setOuvert] = useState<Article | null>(null);
  const { vedette, articles: regles } = useReglages();
  const visibles = articles
    .filter(({ nom }) => regles[nom]?.etat !== 'masque')
    .toSorted(tri === 'choix' ? (a, b) => Number(b.nom === vedette) - Number(a.nom === vedette) : TRIS[tri].ordre);

  return (
    <>
      {complet && (
        <div className="etal__outils">
          <div className="etal__tri" role="group" aria-label="Trier">
            {(Object.keys(TRIS) as (keyof typeof TRIS)[]).map((cle) => (
              <button key={cle} type="button" aria-pressed={tri === cle} onClick={() => setTri(cle)}>
                {TRIS[cle].nom}
              </button>
            ))}
          </div>
        </div>
      )}
      <ul className="etal">
        {visibles.map((article, i) => (
          <Carte key={article.nom} article={article} priorite={complet && i < 3} onVoir={() => setOuvert(article)} />
        ))}
      </ul>
      <Fiche article={ouvert} livraison={livraison} onFermer={() => setOuvert(null)} />
    </>
  );
};
