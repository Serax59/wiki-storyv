'use client';

import type { Article } from '@/lib/boutique';
import { useReglages } from '@/lib/reglages';
import { Ajouter, Prix } from './Offre';
import { Photo } from './Photo';

type Props = { article: Article; onVoir: () => void; priorite?: boolean };

export const Carte = ({ article, onVoir, priorite }: Props) => {
  const { nom, euros, photos, detail, limite, nouveau } = article;
  const reglage = useReglages().articles[nom];
  const note = reglage?.etiquette || (limite ? '10 exemplaires' : nouveau ? 'Nouveau' : detail);
  if (reglage?.etat === 'masque') return null;
  return (
    <li className="carte">
      <Photo src={photos[0]} alt={nom} priorite={priorite} repli={<b aria-hidden="true">{nom}</b>} />
      <div className="carte__texte">
        <h3>
          {photos.length ? (
            <button type="button" className="carte__lien" aria-haspopup="dialog" data-article={nom} onClick={onVoir}>
              {nom}
            </button>
          ) : (
            nom
          )}
        </h3>
        {note && <p className="carte__note">{note}</p>}
      </div>
      <div className="carte__bas">
        <Prix nom={nom} euros={euros} />
        <Ajouter article={article} />
      </div>
    </li>
  );
};
