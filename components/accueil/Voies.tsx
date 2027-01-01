import type { Camp } from '@/lib/camp';
import { withBase } from '@/lib/site';
import { Lien } from '../Lien';
import { Section } from '../Section';

type Voie = { photo: string; alt: string; camp: Camp; nom: string; phrase: string; texte: string; href: string };

const VOIES: Voie[] = [
  {
    photo: 'voie-legal',
    alt: 'Un entrepreneur à son bureau, des liasses de billets devant lui',
    camp: 'vert',
    nom: 'Légal',
    phrase: 'Ouvre ta boîte et fais tourner la ville.',
    texte: 'Entreprises, immobilier, transport, commerce\u00a0: un vrai métier, des clients et des concurrents.',
    href: '/wiki/legal/',
  },
  {
    photo: 'voie-illegal',
    alt: 'Des bikers devant leur local',
    camp: 'illegal',
    nom: 'Illégal',
    phrase: 'Fais-toi un nom sans laisser de traces.',
    texte: 'Les groupes se reprennent sur dossier, partent de zéro et se font un nom par le\u00a0RP.',
    href: '/wiki/illegal/',
  },
  {
    photo: 'voie-services',
    alt: 'Des voitures de police en poursuite, gyrophares allumés',
    camp: 'services',
    nom: 'Services publics',
    phrase: 'Protège, soigne ou gouverne.',
    texte: 'Police, EMS, gouvernement et Weazel\u00a0News tiennent la ville debout.',
    href: '/wiki/services-publics/',
  },
];

export const Voies = () => (
  <Section titre="Trois façons de faire ta&nbsp;place" texte="Le costume, la cagoule ou l’uniforme&nbsp;: à toi de voir lequel te&nbsp;va." className="voies">
    <ul className="voies__bande">
      {VOIES.map(({ photo, alt, camp, nom, phrase, texte, href }) => (
        <li key={href} className="voie" data-camp={camp}>
          <picture>
            <source type="image/avif" srcSet={[420, 720, 900].map((l) => `${withBase(`/ville/${photo}-${l}.avif`)} ${l}w`).join(', ')} sizes="(min-width: 1920px) 620px, (min-width: 1024px) 38vw, 92vw" />
            <img src={withBase(`/ville/${photo}-720.webp`)} width={720} height={864} alt={alt} loading="lazy" decoding="async" />
          </picture>
          <div className="voie__texte">
            <h3>
              <Lien href={href}>{nom}</Lien>
            </h3>
            <p className="voie__phrase">{phrase}</p>
            <p>{texte}</p>
          </div>
        </li>
      ))}
    </ul>
  </Section>
);
