import Link from 'next/link';
import type { ReactNode } from 'react';
import type { Doc } from '@/lib/content';
import { formatDate } from '@/lib/content';
import { SITE } from '@/lib/site';
import { LiftCard, Reveal, Stagger } from './motion';
import { Visual } from './Visual';

type HeadProps = { kicker: string; title: ReactNode; text?: string; action?: ReactNode; as?: 'h1' | 'h2' };

export const SectionHead = ({ kicker, title, text, action, as = 'h2' }: HeadProps) => {
  const Tag = as;
  return (
    <Reveal className="sec-head">
      <div>
        <p className="kicker">{kicker}</p>
        <Tag className={as === 'h1' ? 'page-title' : 'sec-title'}>{title}</Tag>
        {text && <p className="sec-text">{text}</p>}
      </div>
      {action && <div className="sec-head__action">{action}</div>}
    </Reveal>
  );
};

export const Accent = ({ children }: { children: ReactNode }) => <em className="serif-accent">{children}</em>;

export const PostCard = ({ doc, kind }: { doc: Doc; kind: 'guide' | 'news' }) => (
  <LiftCard className="post-card">
    <Link href={doc.href} className="post-card__link">
      <div className="post-card__media">
        <Visual name={doc.image} alt="" />
        <span className="post-card__badge">{doc.card}</span>
      </div>
      <div className="post-card__body">
        <p className="post-card__meta">
          {kind === 'news' ? `${doc.tag ?? 'Annonce'} · ${formatDate(doc.date)}` : `${doc.category} · ${doc.readMinutes} min`}
        </p>
        <h3>{doc.title}</h3>
        {kind === 'guide' && <p className="post-card__text">{doc.description}</p>}
        <span className="link-arrow">
          {kind === 'news' ? 'Lire l’article' : 'Lire le guide'} <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  </LiftCard>
);

export const PostGrid = ({ docs, kind }: { docs: Doc[]; kind: 'guide' | 'news' }) => (
  <Stagger className="post-grid">
    {docs.map((doc) => (
      <PostCard key={doc.href} doc={doc} kind={kind} />
    ))}
  </Stagger>
);

export const FinalCta = () => (
  <section className="final">
    <div className="final__glow" aria-hidden="true" />
    <Reveal className="wrap final__inner">
      <h2>
        Prêt à écrire ta <Accent>Story ?</Accent>
      </h2>
      <p>La ville t’attend. Rejoins le Discord pour suivre l’ouverture et faire partie des premiers citoyens de Story V.</p>
      <div className="hero__cta">
        <Link className="btn btn--accent btn--lg" href="/guides/installer-fivem/">
          Jouer maintenant
        </Link>
        <a className="btn btn--ghost-dark btn--lg" href={SITE.discord} target="_blank" rel="noreferrer">
          Rejoindre le Discord
        </a>
      </div>
    </Reveal>
  </section>
);

export const Breadcrumb = ({ items }: { items: { href?: string; label: string }[] }) => (
  <nav className="crumbs" aria-label="Fil d’Ariane">
    <ol>
      {items.map((item, i) => (
        <li key={item.label}>
          {item.href ? <Link href={item.href}>{item.label}</Link> : <span aria-current="page">{item.label}</span>}
          {i < items.length - 1 && <span aria-hidden="true">›</span>}
        </li>
      ))}
    </ol>
  </nav>
);
