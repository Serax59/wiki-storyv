import type { CSSProperties } from 'react';
import { SITE } from '@/lib/site';
import { Bouton } from '../Bouton';
import { Fond } from '../Fond';
import { Vague } from '../Vague';
import { CompteARebours } from './CompteARebours';

const MOTS = 'Ici, tout le monde part de zéro. Ton nom, ton quartier, ton business\u00a0: tu les gagnes en jouant, scène après scène. Débutant ou habitué, seul ton RP fait la\u00a0différence.'.split(' ');

export const Manifeste = () => (
  <section className="manifeste" aria-labelledby="ouverture">
    <Fond griffes="bas" className="manifeste__fond">
      <div className="cadre">
        <p className="manifeste__phrase">
          {MOTS.map((mot, i) => (
            <span key={i} style={{ '--i': i / MOTS.length } as CSSProperties}>
              {mot}{' '}
            </span>
          ))}
        </p>
        <div className="prochaine">
          <div>
            <h2 id="ouverture">Ouverture prochaine</h2>
            <p>{SITE.openingDate ? 'Rendez-vous en ville.' : 'La date tombera d’abord sur le Discord.'}</p>
          </div>
          {SITE.openingDate && <CompteARebours ouverture={SITE.openingDate} />}
          <Bouton variante="secondaire" href={SITE.discord} icone="discord">
            Être prévenu
          </Bouton>
        </div>
      </div>
    </Fond>
    <Vague className="manifeste__levre" miroir trace="b" />
    <Vague className="manifeste__bas" />
  </section>
);
