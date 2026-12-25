import type { ReactNode } from 'react';
import Link from 'next/link';
import type { Doc } from '@/lib/content';
import { formatDate } from '@/lib/content';
import { SITE, withBase } from '@/lib/site';
import { Breadcrumb } from './Blocks';
import { Reveal } from './motion';
import { SideSearch, Toc } from './wiki/Toc';
import { Banner } from './Banner';

type Props = {
  doc: Doc;
  crumbs: { href?: string; label: string }[];
  kicker: string;
  source: string;
  related?: Doc[];
  extra?: ReactNode;
};

export const Article = ({ doc, crumbs, kicker, source, related = [], extra }: Props) => (
  <div className="wrap article">
    <Breadcrumb items={crumbs} />
    <Reveal className="article__head">
      <p className="kicker">{kicker}</p>
      <h1 className="article__title">{doc.title}</h1>
      <p className="article__meta">
        <b>{doc.sections.length}</b> sections <b>{doc.readMinutes} min</b> de lecture {doc.date && <span>{formatDate(doc.date)}</span>} <span>{source}</span>
      </p>
    </Reveal>

    <div className="article__layout">
      <article className="article__body">
        {doc.image && (
          <Reveal className="article__cover">
            <Banner image={doc.image} label={doc.card} kicker={kicker} />
          </Reveal>
        )}
        {doc.essentiel.length > 0 && (
          <Reveal className="essentiel" delay={0.1}>
            <p className="essentiel__title">L’essentiel en 30 secondes</p>
            <ul>
              {doc.essentiel.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </Reveal>
        )}
        {doc.intro && <div className="prose" dangerouslySetInnerHTML={{ __html: doc.intro }} />}
        {extra}
        {doc.sections.map((section, i) => (
          <Reveal key={section.id} className="article__section">
            <section id={section.id} aria-labelledby={`${section.id}-t`}>
              <p className="article__num serif-accent">{String(i + 1).padStart(2, '0')}</p>
              <h2 id={`${section.id}-t`}>{section.title}</h2>
              <div className="prose" dangerouslySetInnerHTML={{ __html: section.html }} />
            </section>
          </Reveal>
        ))}

        {related.length > 0 && (
          <div className="related">
            <p className="side-card__title">À lire aussi</p>
            <div className="related__grid">
              {related.map((r) => (
                <Link key={r.href} href={r.href} className="related__card">
                  <b>{r.title}</b>
                  <small>{r.readMinutes} min de lecture</small>
                </Link>
              ))}
            </div>
          </div>
        )}
      </article>

      <aside className="article__aside">
        <div className="aside-sticky">
          <SideSearch wikiHref={withBase('/wiki/')} />
          {doc.sections.length > 1 && <Toc items={doc.sections.map(({ id, title }) => ({ id, title }))} />}
          <div className="side-card side-card--dark">
            <p className="side-card__big">Une question ?</p>
            <p>Ouvre un ticket sur le Discord ou tape /wiki.</p>
            <a className="btn btn--accent btn--block" href={SITE.discord} target="_blank" rel="noreferrer">
              Rejoindre le Discord
            </a>
          </div>
        </div>
      </aside>
    </div>
  </div>
);
