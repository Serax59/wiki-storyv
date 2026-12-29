import type { ReactNode } from 'react';
import { campDe } from '@/lib/camp';
import type { Doc } from '@/lib/content';
import { formatDate } from '@/lib/content';
import { historiqueDe } from '@/lib/historique';
import { adresseHistorique, momentDe } from '@/lib/registre';
import { photoDe, SITE } from '@/lib/site';
import { Banniere } from './Banniere';
import { Bouton } from './Bouton';
import type { Etape } from './Fil';
import { Icone } from './Icone';
import { Lien } from './Lien';
import { Liste } from './Liste';
import { Visuel } from './Visuel';
import { CopierLien } from './wiki/CopierLien';
import { Sommaire, SommaireRepliable } from './wiki/Sommaire';
import '@/app/(site)/wiki/wiki.css';

type Partie = { id: string; title: string; contenu: ReactNode };
type Props = { doc: Doc; fil: Etape[]; precedent?: Doc; suivant?: Doc; aussi?: Doc[]; annexe?: Partie; plan?: ReactNode };

const Voisins = ({ precedent, suivant }: Pick<Props, 'precedent' | 'suivant'>) => (
  <nav className="voisins" aria-label="Autres chapitres">
    {precedent && (
      <Lien href={precedent.href} scroll={false} rel="prev" className="voisins__precedent" data-camp={campDe(precedent.href)}>
        <Icone nom="arrow-left" />
        <span>
          <small>Précédent</small>
          <b>{precedent.title}</b>
        </span>
      </Lien>
    )}
    {suivant && (
      <Lien href={suivant.href} scroll={false} rel="next" className="voisins__suivant contour" data-camp={campDe(suivant.href)}>
        <span className="voisins__texte">
          <small>Suivant</small>
          <b className="griffable">
            <span className="entailles" aria-hidden="true" />
            {suivant.title}
          </b>
          <span>{suivant.description}</span>
        </span>
        <span className="voisins__objet">
          <Visuel nom={photoDe(suivant)} camp={campDe(suivant.href)} sizes="(min-width: 768px) 260px, 120px" />
        </span>
        <Icone nom="arrow-right" taille={28} className="voisins__fleche" />
      </Lien>
    )}
  </nav>
);

export const Article = ({ doc, fil, precedent, suivant, aussi = [], annexe, plan }: Props) => {
  const parties: Partie[] = [
    ...doc.sections.map(({ id, title, html }) => ({ id, title, contenu: <div className="prose" dangerouslySetInnerHTML={{ __html: html }} /> })),
    ...(annexe ? [annexe] : []),
  ];
  const ancres = parties.map(({ id, title }) => ({ id, title }));
  const sommaire = ancres.length > 1;
  const [version] = historiqueDe(doc.href);
  const moment = version && momentDe(version.date);
  return (
    <div data-camp={campDe(doc.href)}>
      <Banniere
        photo={photoDe(doc)}
        camp={campDe(doc.href)}
        titre={doc.title}
        accroche={doc.description}
        fil={fil}
        meta={[
          ...(doc.date ? [<time key="date" dateTime={doc.date}>{formatDate(doc.date)}</time>] : []),
          ...(version && moment
            ? [
                <time key="version" dateTime={version.date}>
                  Mis à jour le {moment.jour}/{moment.annee} à {moment.heure}
                </time>,
                <Lien key="historique" className="lien-texte" href={adresseHistorique(doc.href)}>
                  Voir l’historique de la page
                </Lien>,
              ]
            : []),
        ]}
      />
      <article className="cadre article">
        <div className="article__corps">
          {sommaire && <SommaireRepliable ancres={ancres} />}
          {doc.essentiel.length > 0 && (
            <div className="essentiel" role="region" aria-labelledby="titre-essentiel">
              <h2 id="titre-essentiel">L’essentiel</h2>
              <ul className="essentiel__liste">
                {doc.essentiel.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>
          )}
          {doc.intro && <div className="prose" dangerouslySetInnerHTML={{ __html: doc.intro }} />}
          {parties.map(({ id, title, contenu }, i) => (
            <section key={id} id={id} className="chapitre" aria-labelledby={`titre-${id}`}>
              <div className="chapitre__tete">
                <span className="chapitre__numero" aria-hidden="true">
                  {i + 1}
                </span>
                <h2 id={`titre-${id}`}>{title}</h2>
                <CopierLien ancre={id} titre={title} />
              </div>
              {contenu}
            </section>
          ))}
        </div>
        <aside className="article__cote" aria-label="Repères">
          <div className="article__reperes">
            {sommaire && <Sommaire ancres={ancres} />}
            <div className="aide">
              <h2>Une question&nbsp;?</h2>
              <p>
                Pose-la dans le salon Questions, ou tape <code>/wiki</code> sur le Discord.
              </p>
              <Bouton variante="secondaire" taille="compact" href={SITE.discord} icone="discord">
                Aller sur le Discord
              </Bouton>
            </div>
          </div>
        </aside>
        {(precedent || suivant) && <Voisins precedent={precedent} suivant={suivant} />}
        {plan}
        {aussi.length > 0 && (
          <aside className="aussi" aria-labelledby="titre-aussi">
            <h2 id="titre-aussi">À lire aussi</h2>
            <Liste lignes={aussi.map((d) => ({ href: d.href, titre: d.title, texte: d.description, photo: photoDe(d), camp: campDe(d.href) }))} />
          </aside>
        )}
      </article>
    </div>
  );
};
