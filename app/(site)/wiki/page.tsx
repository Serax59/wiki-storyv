import { Bouton } from '@/components/Bouton';
import { Banniere } from '@/components/Banniere';
import { Lien } from '@/components/Lien';
import { Vague } from '@/components/Vague';
import { Visuel } from '@/components/Visuel';
import { ChampRecherche, Explorer, Pages } from '@/components/wiki/Explorer';
import { Monde } from '@/components/wiki/Monde';
import { ancreDe } from '@/lib/ancre';
import { campDe } from '@/lib/camp';
import { getDocs, toEntry, type Doc } from '@/lib/content';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { FAQ, metaPage, photoDe } from '@/lib/site';
import { getVolets } from '@/lib/volets';
import './hub.css';

export const metadata = metaPage({
  titre: 'Wiki officiel\u00a0: règlement et ville',
  description: 'Le wiki officiel de Story\u00a0V\u00a0: règlement complet, lexique du RP, services publics, légal et illégal. À lire avant ta première connexion.',
  photo: 'wiki',
});

const FIL = [{ href: '/', label: 'Accueil' }, { label: 'Wiki' }];

const Depart = ({ pages }: { pages: Doc[] }) => (
  <section className="depart" aria-labelledby="titre-depart">
    <div className="cadre depart__cadre">
      <h2 id="titre-depart">Nouveau sur le serveur&nbsp;?</h2>
      <ol className="depart__liste">
        {pages.map((page) => (
          <li key={page.href}>
            <Lien href={page.href}>
              <span className="depart__texte">
                <b>{page.title}</b>
              </span>
              <span className="depart__objet">
                <Visuel nom={photoDe(page)} camp={campDe(page.href)} sizes="(min-width: 900px) 240px, 104px" />
              </span>
            </Lien>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

const Reglement = ({ pages }: { pages: Doc[] }) => (
  <section className="catalogue" aria-labelledby="titre-reglement">
    <Vague ton="couche" className="catalogue__vague" />
    <div className="cadre reglement">
      <div className="reglement__tete">
        <h2 id="titre-reglement">Règlement général</h2>
        <p>Une scène perdue mais bien jouée vaut mieux qu’une victoire gagnée en trichant.</p>
        <div className="reglement__liens">
          <Bouton href="/wiki/reglement/#en-bref">L’essentiel en 3 minutes</Bouton>
          <Bouton variante="secondaire" href="/historique/" icone="clock">
            Dernières modifications
          </Bouton>
        </div>
      </div>
      <ul className="chapitres">
        {pages.map((page) => (
          <li key={page.href}>
            <Lien className="chapitres__lien" href={page.href}>
              <span className="chapitres__objet">
                <Visuel nom={photoDe(page)} camp={campDe(page.href)} sizes="84px" />
              </span>
              <div>
                <h3>{page.card}</h3>
                <p>{page.description}</p>
              </div>
            </Lien>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default function Wiki() {
  const pages = getDocs('wiki');
  const premieres = pages.filter((d) => d.starter).sort((a, b) => a.starter! - b.starter!);
  const [communes, ...mondes] = getVolets();

  return (
    <Explorer
      entrees={[
        ...[...pages, ...getDocs('guides')].map(toEntry),
        {
          href: '/recrutements/',
          title: 'Recrutements du staff',
          category: 'Recrutement',
          description: 'Ce qu’on attend de toi, le formulaire pour postuler et la suite en cas de refus.',
          sectionTitles: [],
          text: 'Modération IG et Modération Discord : choisis ton poste et remplis le formulaire sur le site. Le staff lit tes réponses, puis on se parle de vive voix. Dossier refusé : tu peux repostuler après 7 jours.',
        },
        ...FAQ.map(({ q, a }) => ({ href: `/faq/#${ancreDe(q)}`, title: q, category: 'Questions fréquentes', description: '', sectionTitles: [], text: a, question: true })),
      ]}
    >
      <DonneesStructurees donnees={[filAriane(FIL, '/wiki/')]} />
      <Banniere photo="wiki" titre="Wiki" accroche="Règles, métiers, illégal : connais la ville avant d’y mettre les pieds." fil={FIL} />
      <div className="cadre portail">
        <ChampRecherche />
      </div>
      <Pages>
        <Depart pages={premieres} />
        <Reglement pages={communes!.pages.slice(1)} />
        <div className="mondes">
          <Vague ton="couche" className="mondes__vague" />
          {mondes.map((volet) => (
            <Monde key={volet.titre} pages={volet.pages} />
          ))}
        </div>
      </Pages>
    </Explorer>
  );
}
