import { Banniere } from '@/components/Banniere';
import { Lien } from '@/components/Lien';
import { Etat } from '@/components/recrutement/Etat';
import { Section } from '@/components/Section';
import { Visuel } from '@/components/Visuel';
import { POSTES } from '@/lib/postes';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { metaPage, SITE } from '@/lib/site';
import '../pages.css';
import './recrutements.css';

export const metadata = metaPage({
  titre: 'Recrutements du staff',
  description: 'Le staff Story\u00a0V recrute\u00a0: ce qu’on attend de toi, les postes, le formulaire pour postuler sur le site et la suite en cas de refus.',
  photo: 'recrutement',
});

const FIL = [{ href: '/', label: 'Accueil' }, { label: 'Recrutements' }];

const ATTENTES = [
  ['Être présent', 'Le staff accueille les joueurs et suit les tickets\u00a0: on cherche des personnes actives.'],
  ['Garder son calme', 'Un désaccord se règle posément, avec des faits\u00a0: on cherche des personnes matures.'],
  ['Connaître le RP', 'Tu fais respecter le règlement\u00a0: lis-le en entier avant de postuler.'],
];

const ETAPES = [
  ['Ton dossier', 'Choisis ton poste et remplis le formulaire ici, sur le site.'],
  ['L’étude du dossier', 'Le staff lit tes réponses et te répond en message privé sur Discord.'],
  ['L’entretien vocal', 'Ton dossier convient\u00a0? On se parle de vive voix.'],
];

export default function Recrutements() {
  return (
    <div data-camp="staff">
      <DonneesStructurees donnees={[filAriane(FIL, '/recrutements/')]} />
      <Banniere camp="staff" photo="recrutement" titre="Recrutements" accroche="Story V se construit à plusieurs. Voici les profils qu’on cherche, et comment postuler." fil={FIL} />
      <Section titre="Choisis ton poste" id="postes">
        <ul className="postes">
          {POSTES.map(({ slug, nom, accroche }) => (
            <li key={slug}>
              <Lien className="postes__carte contour" href={`/recrutements/${slug}/`}>
                <h3 className="griffable">
                  <span className="entailles" aria-hidden="true" />
                  {nom}
                </h3>
                <p>{accroche}</p>
                <Etat poste={slug} />
              </Lien>
            </li>
          ))}
        </ul>
      </Section>
      <Section titre="Ce qu’on cherche">
        <dl className="attentes">
          {ATTENTES.map(([titre, detail]) => (
            <div key={titre}>
              <dt>{titre}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section alterne vague titre="Comment ça se passe">
        <ol className="feuilles">
          {ETAPES.map(([titre, detail]) => (
            <li key={titre}>
              <h3>{titre}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
        <div className="apres">
          <div className="apres__refus">
            <h3>Dossier refusé&nbsp;?</h3>
            <p>Tu peux repostuler après 7&nbsp;jours.</p>
          </div>
          <Lien className="apres__ville contour" href={SITE.offres} data-camp="services">
            <span className="apres__objet">
              <Visuel nom="ville-services" camp="services" sizes="(min-width: 768px) 220px, 130px" />
            </span>
            <div>
              <h3 className="griffable">
                <span className="entailles" aria-hidden="true" />
                Tu cherches la police, l’EMS ou Weazel News&nbsp;?
              </h3>
              <p>C’est du RP, pas du staff.</p>
              <span className="lien">
                Voir les offres d’emploi
              </span>
            </div>
          </Lien>
        </div>
      </Section>
    </div>
  );
}
