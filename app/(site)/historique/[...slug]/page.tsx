import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Banniere } from '@/components/Banniere';
import { Differences } from '@/components/historique/Differences';
import { Lien } from '@/components/Lien';
import { OuvrirAncre } from '@/components/OuvrirAncre';
import { campDe } from '@/lib/camp';
import { getDoc, getDocs } from '@/lib/content';
import { dernieresModifications, historiqueDe } from '@/lib/historique';
import { auteurDe, momentDe, titreDe } from '@/lib/registre';
import { typographie } from '@/lib/rendu';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { metaPage, photoDe } from '@/lib/site';
import '@/components/historique/historique.css';

type Params = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export const generateStaticParams = () =>
  [...new Set([...getDocs('wiki'), ...dernieresModifications()].map(({ href }) => href))].map((href) => ({ slug: href.split('/').slice(2, -1) }));

const lirePage = async ({ params }: Params) => {
  const { slug } = await params;
  const href = `/wiki/${slug.join('/')}/`;
  const doc = getDoc('wiki', slug);
  const versions = historiqueDe(href);
  const titre = doc?.title ?? (versions[0] && typographie(versions[0].titre));
  return titre ? { href, doc, versions, titre, photo: doc ? photoDe(doc) : 'historique' } : null;
};

export async function generateMetadata(props: Params): Promise<Metadata> {
  const page = await lirePage(props);
  return page
    ? {
        ...metaPage({ titre: `${page.titre}, historique`, description: `Les versions de la page «\u00a0${page.titre}\u00a0» du wiki Story\u00a0V.`, photo: page.photo }),
        robots: { index: false, follow: true },
      }
    : {};
}

export default async function VersionsDePage(props: Params) {
  const page = await lirePage(props);
  if (!page) notFound();
  const { href, doc, versions, titre, photo } = page;
  const camp = campDe(href);
  const fil = [{ href: '/', label: 'Accueil' }, { href: '/historique/', label: 'Historique' }, { label: titre }];
  return (
    <div data-camp={camp}>
      <DonneesStructurees donnees={[filAriane(fil, href.replace('/wiki/', '/historique/'))]} />
      <Banniere
        photo={photo}
        camp={camp}
        titre={titre}
        accroche={versions.length > 1 ? `${versions.length} versions, de la plus récente à la plus ancienne.` : 'Les versions de cette page.'}
        fil={fil}
        meta={doc ? [<Lien key="page" className="lien" href={href}>Lire la page</Lien>] : ['Page retirée du wiki']}
      />
      <div className="cadre versions">
        {versions.length === 0 && <p>Aucune version enregistrée pour le moment.</p>}
        <div className="faq">
          <OuvrirAncre />
          {versions.map((version, rang) => {
            const { jour, annee, heure } = momentDe(version.date);
            const { numero, changements, action } = version;
            return (
              <details key={version.id} id={`v${numero}`} open={rang === 0}>
                <summary>
                  <span className="version__numero">
                    <span className="sr-only">Version </span>
                    {numero}
                  </span>
                  <span className="version__texte">
                    <h2 className="faq__question">{titreDe(version)}</h2>
                    <span className="version__meta">
                      <time dateTime={version.date}>
                        {jour}/{annee} à {heure}
                      </time>
                      , {auteurDe(version)}
                    </span>
                  </span>
                  <span className="faq__signe" />
                </summary>
                <div className="version__corps">
                  {changements.length > 0 ? (
                    <Differences changements={changements} />
                  ) : (
                    <p>{action === 'creation' ? 'Première version de la page, rien à comparer.' : 'Le texte n’a pas changé.'}</p>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      </div>
    </div>
  );
}
