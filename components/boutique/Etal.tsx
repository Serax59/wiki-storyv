'use client';

import { useState } from 'react';
import { flushSync } from 'react-dom';
import { animationsLancees } from '@/lib/animations';
import type { Article } from '@/lib/boutique';
import { Carte } from './Carte';
import { Fiche } from './Fiche';

type Props = { articles: Article[]; livraison?: string; complet?: boolean };

const TRIS = {
  choix: { nom: 'Sélection', ordre: () => 0 },
  bas: { nom: 'Moins cher', ordre: (a: Article, b: Article) => a.euros - b.euros },
  haut: { nom: 'Plus cher', ordre: (a: Article, b: Article) => b.euros - a.euros },
};

const adoucir = (changer: () => void) => {
  if (!document.startViewTransition || !animationsLancees()) return changer();
  document.startViewTransition(() => flushSync(changer)).ready.catch(() => {});
};

export const Etal = ({ articles, livraison, complet = false }: Props) => {
  const [marque, setMarque] = useState('');
  const [tri, setTri] = useState<keyof typeof TRIS>('choix');
  const [ouvert, setOuvert] = useState<Article | null>(null);
  const marques = [...new Set(articles.map((article) => article.marque).filter((nom) => nom && nom !== 'Autres'))].filter((nom) => articles.filter((article) => article.marque === nom).length > 1) as string[];
  const visibles = articles.filter((article) => !marque || article.marque === marque).toSorted(TRIS[tri].ordre);

  return (
    <>
      {complet && (
        <div className="etal__outils">
          {marques.length > 1 && (
            <div className="filtres" role="group" aria-label="Filtrer par marque">
              {['', ...marques].map((nom) => (
                <button key={nom} type="button" aria-pressed={marque === nom} onClick={() => adoucir(() => setMarque(nom))}>
                  <span className="entailles" aria-hidden="true" />
                  {nom || 'Tout'}
                </button>
              ))}
            </div>
          )}
          <div className="etal__tri" role="group" aria-label="Trier">
            {(Object.keys(TRIS) as (keyof typeof TRIS)[]).map((cle) => (
              <button key={cle} type="button" aria-pressed={tri === cle} onClick={() => adoucir(() => setTri(cle))}>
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
