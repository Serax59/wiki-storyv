import type { ReactNode } from 'react';
import { Lien } from './Lien';
import { Vague } from './Vague';

type Props = { groupes: { titre: string; liens: { href: string; label: string }[] }[]; note: ReactNode; children: ReactNode };

export const Pied = ({ groupes, note, children }: Props) => (
  <footer className="pied">
    <Vague trace="b" ton="couche" />
    <div className="cadre">
      <div className="pied__plan">
        {groupes.map(({ titre, liens }) => (
          <nav key={titre} aria-label={titre}>
            <h2>{titre}</h2>
            <ul>
              {liens.map(({ href, label }) => (
                <li key={href}>
                  <Lien href={href}>{label}</Lien>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <p className="pied__note">{note}</p>
      <div className="pied__bas">{children}</div>
    </div>
  </footer>
);
