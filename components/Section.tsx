import type { ReactNode } from 'react';
import { Vague } from './Vague';

type Props = {
  titre?: ReactNode;
  texte?: ReactNode;
  action?: ReactNode;
  barre?: boolean;
  alterne?: boolean;
  vague?: boolean | 'a' | 'b';
  id?: string;
  className?: string;
  children?: ReactNode;
};

export const Section = ({ titre, texte, action, barre, alterne, vague, id, className, children }: Props) => (
  <section id={id} className={['section', alterne && 'section--alterne', vague && 'section--vague', className].filter(Boolean).join(' ')}>
    {vague && <Vague trace={vague === 'b' ? 'b' : 'a'} ton={alterne ? 'couche' : 'noir'} />}
    <div className="cadre">
      {titre && (
        <div className="section__tete">
          <div>
            {barre && <span className="entailles" aria-hidden="true" />}
            <h2>{titre}</h2>
            {texte && action && <p className="section__texte">{texte}</p>}
          </div>
          {(texte || action) && <div className="section__cote">{action ? <div className="section__action">{action}</div> : <p className="section__texte">{texte}</p>}</div>}
        </div>
      )}
      {children}
    </div>
  </section>
);
