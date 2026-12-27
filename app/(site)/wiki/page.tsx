import { Bouton } from '@/components/Bouton';
import { Banniere } from '@/components/Banniere';
import { Lien } from '@/components/Lien';
import { Visuel } from '@/components/Visuel';
import { ChampRecherche, Explorer, Pages } from '@/components/wiki/Explorer';
import { Monde } from '@/components/wiki/Monde';
import { ancreDe } from '@/lib/ancre';
import { campDe } from '@/lib/camp';
import { getDocs, toEntry, type Doc } from '@/lib/content';
import { typographie } from '@/lib/rendu';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { FAQ, metaPage, photoDe } from '@/lib/site';
import './hub.css';

export const metadata = metaPage({
  titre: 'Wiki officiel\u00a0: règlement et ville',
  description: 'Le wiki officiel de Story\u00a0V\u00a0: règlement complet, lexique du RP, services publics, légal et illégal. À lire avant ta première connexion.',
  photo: 'wiki',
});

const FIL = [{ href: '/', label: 'Accueil' }, { label: 'Wiki' }];

const REGLEMENT = '/wiki/reglement/';
const MONDES = ['Légal', 'Illégal', 'Services publics'];

const premierePhrase = (texte: string) => typographie(/^.*?[.!?](?=\s|$)/.exec(texte)?.[0] ?? texte);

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

const Reglement = ({ pages }: { pages: Doc[] }) => {
  const accueil = pages.find(({ href }) => href === REGLEMENT);
  const regle = accueil?.sections[0];
  return (
    <section className="reglement" aria-labelledby="titre-reglement">
      <div className="reglement__tete">
        <h2 id="titre-reglement">Règlement</h2>
        {accueil && regle && (
          <>
            <p>{premierePhrase(regle.text)}</p>
            <div className="reglement__liens">
              <Bouton href={accueil.href}>Lire le règlement</Bouton>
              <Bouton variante="secondaire" href="/historique/" icone="clock">
                Voir les dernières modifications
              </Bouton>
            </div>
          </>
        )}
      </div>
      <ol className="chapitres">
        {pages
          .filter((page) => page !== accueil)
          .map((page, i) => {
            const camp = campDe(page.href);
            return (
              <li key={page.href} data-camp={camp}>
                <Lien className="chapitres__lien" href={page.href}>
                  <span className="chapitres__numero">{i + 1}</span>
                  <span className="entailles" aria-hidden="true" />
                  <div>
                    <h3>{page.title}</h3>
                    <p>{page.description}</p>
                  </div>
                  <span className="chapitres__objet">
                    <Visuel nom={photoDe(page)} camp={camp} sizes="170px" />
                  </span>
                </Lien>
              </li>
            );
          })}
      </ol>
    </section>
  );
};

export default function Wiki() {
  const pages = getDocs('wiki');
  const premieres = pages.filter((d) => d.starter).sort((a, b) => a.starter! - b.starter!);
  const de = (nom: string) => pages.filter((d) => d.category === nom);
  const reglement = de('Règlement');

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
      <Pages
        depart={<Depart pages={premieres} />}
        reglement={{ nom: 'Règlement', nombre: reglement.length, contenu: <Reglement pages={reglement} /> }}
        mondes={MONDES.map((nom) => ({ nom, nombre: de(nom).length, contenu: <Monde pages={de(nom)} /> }))}
      />
    </Explorer>
  );
}
