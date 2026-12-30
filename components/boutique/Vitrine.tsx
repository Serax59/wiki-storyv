'use client';

import { useEffect, useState } from 'react';
import { articleDe, type Article } from '@/lib/boutique';
import { useReglages } from '@/lib/reglages';
import { Ajouter, Prix } from './Offre';
import { Photo } from './Photo';

export const Vitrine = ({ articles: nouveaux }: { articles: Article[] }) => {
  const [rang, setChoix] = useState(0);
  const [charge, setCharge] = useState(false);
  useEffect(() => {
    const fini = () => setCharge(true);
    if (document.readyState === 'complete') return fini();
    addEventListener('load', fini, { once: true });
    return () => removeEventListener('load', fini);
  }, []);
  const { vedette, articles: regles } = useReglages();
  const avant = articleDe(vedette);
  const articles = (avant ? [avant, ...nouveaux.filter(({ nom }) => nom !== vedette)] : nouveaux).filter(({ nom }) => regles[nom]?.etat !== 'masque');
  const choix = rang < articles.length ? rang : 0;
  const article = articles[choix];
  if (!article) return null;
  return (
    <div className="phare" role="group" aria-label="Nouveautés">
      <div className="phare__photo">
        {articles.map(({ nom, photos }, i) => (
          <div key={nom} data-montre={i === choix || undefined}>
            {(charge || i === choix) && <Photo src={photos[0]} alt={i === choix ? nom : ''} sizes="(min-width: 1024px) 72vw, 100vw" priorite={!i} />}
          </div>
        ))}
      </div>
      <div className="phare__achat" aria-live="polite">
        {regles[article.nom]?.etiquette && <p className="reglage-etiquette">{regles[article.nom]!.etiquette}</p>}
        <p className="phare__nom">{article.nom}</p>
        <Prix nom={article.nom} euros={article.euros} />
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
