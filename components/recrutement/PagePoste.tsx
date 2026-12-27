import { Banniere } from '@/components/Banniere';
import { Bouton } from '@/components/Bouton';
import { Lien } from '@/components/Lien';
import { Section } from '@/components/Section';
import { POSTES, type Poste } from '@/lib/postes';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { metaPage } from '@/lib/site';
import { Etat } from './Etat';
import { Formulaire } from './Formulaire';
import '@/app/(site)/pages.css';
import '@/app/(site)/recrutements/recrutements.css';
import './postuler.css';

const trouver = (slug: Poste) => POSTES.find((poste) => poste.slug === slug)!;

export const metaPoste = (slug: Poste) => {
  const { nom, accroche } = trouver(slug);
  return metaPage({ titre: `${nom} : postuler`, description: `${accroche} Remplis ton dossier de recrutement Story\u00a0V directement sur le site.`, photo: 'recrutement' });
};

export const PagePoste = ({ slug }: { slug: Poste }) => {
  const { nom, accroche, missions } = trouver(slug);
  const autres = POSTES.filter((poste) => poste.slug !== slug);
  const fil = [{ href: '/', label: 'Accueil' }, { href: '/recrutements/', label: 'Recrutements' }, { label: nom }];
  return (
    <div data-camp="staff">
      <DonneesStructurees donnees={[filAriane(fil, `/recrutements/${slug}/`)]} />
      <Banniere camp="staff" photo="recrutement" titre={nom} accroche={accroche} fil={fil} actions={<Bouton taille="grand" href="#postuler">Postuler</Bouton>} />
      <Section titre="Ce que tu feras">
        <dl className="attentes">
          {missions.map(([titre, detail]) => (
            <div key={titre}>
              <dt>{titre}</dt>
              <dd>{detail}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section id="postuler" alterne vague>
        <div className="postuler">
          <Formulaire poste={slug} />
          <aside className="postuler__bref" aria-label="En bref">
            <h2>En bref</h2>
            <dl>
              <div>
                <dt>Poste</dt>
                <dd>{nom}</dd>
              </div>
              <div>
                <dt>Statut</dt>
                <dd>
                  <Etat poste={slug} />
                </dd>
              </div>
              <div>
                <dt>Réponse</dt>
                <dd>En message privé, sur Discord</dd>
              </div>
              <div>
                <dt>Ensuite</dt>
                <dd>Un entretien vocal</dd>
              </div>
            </dl>
            <p>Tes réponses restent dans cet onglet tant que tu n’as rien envoyé.</p>
            {autres.map((poste) => (
              <Lien key={poste.slug} className="lien" href={`/recrutements/${poste.slug}/`}>
                Voir {poste.nom}
              </Lien>
            ))}
          </aside>
        </div>
      </Section>
    </div>
  );
};
