'use client';

import { useState } from 'react';
import type { Article } from '@/lib/boutique';
import { Fenetre } from '../Fenetre';
import { Ajouter, Prix } from './Offre';
import { Photo } from './Photo';

type Props = { article: Article | null; livraison?: string; onFermer: () => void };

const Galerie = ({ nom, photos }: Article) => {
  const [vue, setVue] = useState(0);
  return (
    <div className="galerie">
      <div className="galerie__photo">
        {photos.map((photo, i) => (
          <div key={photo} data-montre={i === vue || undefined}>
            <Photo src={photo} alt={i === vue ? `${nom}, photo ${vue + 1}` : ''} sizes="(min-width: 800px) 720px, 100vw" priorite={!i} />
          </div>
        ))}
      </div>
      {photos.length > 1 && (
        <div className="galerie__vues">
          {photos.map((photo, i) => (
            <button key={photo} type="button" aria-label={`Photo ${i + 1}`} aria-pressed={i === vue} onClick={() => setVue(i)}>
              <Photo src={photo} sizes="116px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export const Fiche = ({ article, livraison, onFermer }: Props) => {
  const [dernier, setDernier] = useState(article);
  if (article && article !== dernier) setDernier(article);
  const montre = article ?? dernier;
  return (
    <Fenetre ouverte={!!article} onFermer={onFermer} titre={montre?.nom ?? 'Article'} taille="large" className="fiche">
      {montre && (
        <>
          <Galerie key={montre.nom} {...montre} />
          <div className="fiche__bas">
            <div>
              <Prix nom={montre.nom} euros={montre.euros} />
              <p>{[montre.detail && `${montre.detail}.`, montre.livraison ?? livraison, montre.limite && '10 exemplaires, pas un de plus.'].filter(Boolean).join(' ')}</p>
            </div>
            <Ajouter article={montre} fort />
          </div>
        </>
      )}
    </Fenetre>
  );
};
