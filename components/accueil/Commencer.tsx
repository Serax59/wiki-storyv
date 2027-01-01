import type { Camp } from '@/lib/camp';
import { MEMBRES } from '@/lib/membres';
import { SITE } from '@/lib/site';
import { Lien } from '../Lien';
import { Visuel } from '../Visuel';

type Etape = { titre: string; texte: string; href: string; lien: string; objet: string };

const PARCOURS: { cle: string; nom: string; camp: Camp; etapes: Etape[] }[] = [
  {
    cle: 'joueur',
    nom: 'Joueur',
    camp: 'vert',
    etapes: [
      { titre: 'Rejoins le Discord', texte: 'Annonces, tickets, événements\u00a0: tout se passe là-bas, et la date d’ouverture y sera donnée.', href: SITE.discord, lien: 'discord.gg/storyv', objet: 'radio' },
      { titre: 'Lis le règlement', texte: 'Quelques minutes pour connaître les règles de la ville. Te connecter, c’est les accepter.', href: '/wiki/reglement/', lien: 'Lire le règlement', objet: 'contrat' },
      { titre: 'Prépare FiveM', texte: 'Installe FiveM, relie ton compte Discord, et tu es prêt pour le jour de l’ouverture.', href: '/guides/installer-fivem/', lien: 'Installer FiveM', objet: 'fivem' },
    ],
  },
  {
    cle: 'groupe',
    nom: 'Groupe',
    camp: 'illegal',
    etapes: [
      { titre: 'Prépare ton dossier', texte: `Ton équipe et votre histoire, dans un document en ligne. Il te faut ${MEMBRES}.`, href: '/wiki/illegal/', lien: 'Découvrir l’illégal', objet: 'cagoule' },
      { titre: 'Reprends un groupe', texte: 'Dans le salon Offres-Illégales du Discord, colle le lien de ton dossier\u00a0: le staff étudie chaque demande.', href: SITE.discord, lien: 'Ouvrir le Discord', objet: 'telephone' },
      { titre: 'Fais tes preuves', texte: 'Une fois validé, ton groupe part de zéro et grandit par paliers.', href: '/wiki/reglement/gangs/', lien: 'Voir les paliers', objet: 'billets' },
    ],
  },
];

export const Commencer = () => (
  <div className="commencer">
    <fieldset className="bascule">
      <legend className="sr-only">Type de parcours</legend>
      {PARCOURS.map(({ cle, nom }, i) => (
        <label key={cle}>
          <input className="sr-only" type="radio" name="parcours" value={cle} defaultChecked={i === 0} />
          {nom}
        </label>
      ))}
    </fieldset>
    {PARCOURS.map(({ cle, camp, etapes }) => (
      <ol key={cle} className={`etapes etapes--${cle}`} data-camp={camp}>
        {etapes.map(({ titre, texte, href, lien, objet }) => (
          <li key={titre}>
            <div className="etapes__scene">
              <Visuel nom={objet} camp={camp} sizes="(min-width: 1024px) 210px, 120px" />
            </div>
            <div className="etapes__texte">
              <h3>{titre}</h3>
              <p>{texte}</p>
            </div>
            <Lien className="lien" href={href}>
              {lien}
            </Lien>
          </li>
        ))}
      </ol>
    ))}
  </div>
);
