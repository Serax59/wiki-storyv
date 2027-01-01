import type { CSSProperties } from 'react';
import type { Camp } from '@/lib/camp';
import { MEMBRES } from '@/lib/membres';
import { SITE } from '@/lib/site';
import { OBJETS, type Objet } from '@/lib/visuels';
import { Fond } from '../Fond';
import { Griffes } from '../Griffes';
import { Lien } from '../Lien';
import { Vague } from '../Vague';
import { Visuel } from '../Visuel';
import { SurvolRoles } from './SurvolRoles';

type Role = { cle: string; nom: string; chasse: number; objet: Objet; camp: Camp; phrase: string; detail: string; href: string; lien: string };

const ROLES: Role[] = [
  {
    cle: 'flic',
    nom: 'Flic',
    chasse: 2.2,
    objet: 'insigne',
    camp: 'services',
    phrase: 'Tiens la rue sans perdre ton sang-froid.',
    detail: 'La police patrouille et enquête. Tu postules sur le Discord, puis tu suis une formation.',
    href: SITE.offres,
    lien: 'Voir les offres d’emploi',
  },
  {
    cle: 'medecin',
    nom: 'Médecin',
    chasse: 4.79,
    objet: 'stetho',
    camp: 'secours',
    phrase: 'Dans la rue, chaque seconde compte.',
    detail: 'L’EMS soigne, réanime et transporte les blessés. Tu postules sur le Discord, puis tu suis une formation.',
    href: SITE.offres,
    lien: 'Voir les offres d’emploi',
  },
  {
    cle: 'journaliste',
    nom: 'Journaliste',
    chasse: 7.08,
    objet: 'micro',
    camp: 'actualites',
    phrase: 'Trouve l’info avant tout le monde.',
    detail: 'Reportages, interviews, annonces\u00a0: Weazel News informe la ville. Tu postules auprès de sa direction.',
    href: SITE.offres,
    lien: 'Voir les offres d’emploi',
  },
  {
    cle: 'patron',
    nom: 'Patron',
    chasse: 4.29,
    objet: 'mallette',
    camp: 'vert',
    phrase: 'Ton enseigne, ton équipe, tes galères.',
    detail: 'Garage, restaurant, taxis\u00a0: tu déposes un dossier, puis tu recrutes tes employés.',
    href: '/wiki/legal/',
    lien: 'Découvrir le légal',
  },
  {
    cle: 'braqueur',
    nom: 'Braqueur',
    chasse: 5.88,
    objet: 'cagoule',
    camp: 'illegal',
    phrase: 'Prépare ton coup, assume la suite.',
    detail: `Un groupe se reprend sur dossier, avec ${MEMBRES}, et part de zéro.`,
    href: '/wiki/illegal/',
    lien: 'Découvrir l’illégal',
  },
];

const taillesDe = (objet: Objet) => {
  const { l, h } = OBJETS[objet];
  const [geant, large, bureau, telephone] = [584, 490, 370, 272].map((hauteur) => `${Math.round((hauteur * l) / h)}px`);
  return `(min-width: 2400px) ${geant}, (min-width: 1920px) ${large}, (min-width: 1024px) ${bureau}, ${telephone}`;
};

export const Roles = () => (
  <section className="roles" aria-labelledby="roles">
    <div className="roles__fonds">
      <Fond />
      {ROLES.map(({ cle, camp }) => (
        <Fond key={cle} camp={camp} className="roles__teinte">
          <Griffes coin="bas" camp={camp} sizes="(min-width: 1920px) 560px, 27vw" />
        </Fond>
      ))}
    </div>
    <Vague className="roles__levre" miroir />
    <div className="cadre roles__cadre">
      <h2 id="roles">Qui seras-tu&nbsp;?</h2>
      <fieldset className="roles__noms">
        <legend className="sr-only">Choisis un rôle</legend>
        <SurvolRoles />
        {ROLES.map(({ cle, nom, camp }, i) => (
          <label key={cle} data-camp={camp}>
            <input className="sr-only" type="radio" name="role" value={cle} defaultChecked={i === 0} aria-describedby={`role-${cle}`} />
            <span className="entailles" aria-hidden="true" />
            <span className="roles__nom" data-nom={nom}>
              {nom}
            </span>
          </label>
        ))}
      </fieldset>
      <div className="roles__scene">
        {ROLES.map(({ cle, nom, chasse, objet, camp, phrase, detail, href, lien }) => (
          <Fond key={cle} camp={camp} griffes="haut" className="role">
            <div className="role__objet">
              <Visuel nom={objet} camp={camp} sizes={taillesDe(objet)} />
            </div>
            <div className="role__texte">
              <h3 style={{ '--chasse': chasse } as CSSProperties}>{nom}</h3>
              <p className="role__phrase">{phrase}</p>
              <p id={`role-${cle}`}>{detail}</p>
              <Lien className="lien" href={href}>
                {lien}
              </Lien>
            </div>
          </Fond>
        ))}
      </div>
    </div>
  </section>
);
