import type { ReactNode } from 'react';
import type { Camp } from '@/lib/camp';
import { Fil, type Etape } from './Fil';
import { Fond } from './Fond';
import { Vague } from './Vague';
import { Visuel } from './Visuel';

type Props = { photo: string; titre: ReactNode; accroche?: ReactNode; fil?: Etape[]; meta?: ReactNode[]; actions?: ReactNode; camp?: Camp; campObjet?: Camp; className?: string };

export const Banniere = ({ photo, titre, accroche, fil, meta = [], actions, camp = 'vert', campObjet = camp, className = '' }: Props) => (
  <header className={`banniere sous-entete ${className}`.trim()} data-camp={camp}>
    <Fond camp={camp} griffes="bas" priorite className="banniere__fond" />
    <Vague className="banniere__vague" />
    <div className="cadre banniere__cadre">
      <div className="banniere__texte">
        {fil && <Fil etapes={fil} />}
        <h1>{titre}</h1>
        {accroche && <p className="accroche">{accroche}</p>}
        {meta.length > 0 && (
          <p className="banniere__meta">
            {meta.map((info, i) => (
              <span key={i}>{info}</span>
            ))}
          </p>
        )}
        {actions && <div className="boutons">{actions}</div>}
      </div>
      <div className="banniere__objet">
        <Visuel nom={photo} camp={campObjet} priorite sizes="(min-width: 1024px) 460px, (min-width: 768px) 300px, 190px" />
      </div>
    </div>
  </header>
);
