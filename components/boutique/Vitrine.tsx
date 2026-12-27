'use client';

import { useState } from 'react';
import type { Article } from '@/lib/boutique';
import { Ajouter, Prix } from './Offre';
import { Photo } from './Photo';

export const Vitrine = ({ articles }: { articles: Article[] }) => {
  const [choix, setChoix] = useState(0);
  const article = articles[choix]!;
  return (
    <div className="phare" role="group" aria-label="Nouveautés">
      <div className="phare__photo">
        {articles.map(({ nom, photos }, i) => (
          <div key={nom} data-montre={i === choix || undefined}>
            <Photo src={photos[0]} alt={i === choix ? nom : ''} sizes="(min-width: 1024px) 72vw, 100vw" priorite={!i} />
          </div>
        ))}
      </div>
      <div className="phare__achat" aria-live="polite">
        <p className="phare__nom">{article.nom}</p>
        <Prix euros={article.euros} />
        <Ajouter article={article} fort />
      </div>
      <div className="phare__choix">
        {articles.map(({ nom, photos }, i) => (
          <button key={nom} type="button" aria-label={nom} aria-pressed={i === choix} onClick={() => setChoix(i)}>
            <Photo src={photos[0]} sizes="116px" />
          </button>
        ))}
      </div>
    </div>
  );
};
