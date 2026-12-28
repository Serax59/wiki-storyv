import type { ReactNode } from 'react';
import type { Camp } from '@/lib/camp';
import { Lien } from './Lien';
import { Visuel } from './Visuel';

export type Ligne = { href: string; titre: ReactNode; texte?: ReactNode; meta?: ReactNode; numero?: number; photo?: string | null; camp?: Camp };

type Props = { lignes: Ligne[]; niveau?: 'h2' | 'h3' | 'h4'; colonnes?: 1 | 2; className?: string };

export const Liste = ({ lignes, niveau: Titre = 'h3', colonnes = 1, className = '' }: Props) => (
  <ul className={`liste ${colonnes === 2 ? 'liste--deux' : ''} ${className}`.replace(/\s+/g, ' ').trim()}>
    {lignes.map(({ href, titre, texte, meta, numero, photo, camp }) => (
      <li key={href} data-camp={camp}>
        <Lien className="liste__lien" href={href}>
          {numero !== undefined && <span className="liste__numero">{numero}</span>}
          {photo && (
            <span className="liste__photo">
              <Visuel nom={photo} camp={camp} sizes="(min-width: 768px) 150px, 88px" />
            </span>
          )}
          <span className="entailles" aria-hidden="true" />
          <div className="liste__corps">
            <Titre className="liste__titre">{titre}</Titre>
            {texte && <p className="liste__texte">{texte}</p>}
            {meta && <p className="liste__meta">{meta}</p>}
          </div>
        </Lien>
      </li>
    ))}
  </ul>
);
