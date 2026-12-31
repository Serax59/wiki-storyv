import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { createElement } from 'react';
import type { Etape } from '@/components/Fil';
import type { Doc } from './content';
import { typographie } from './rendu';
import { metaPage, photoDe, SITE, type Question } from './site';

type Donnee = { '@type': string } & Record<string, unknown>;

const DESCRIPTION_MIN = 120;
const DESCRIPTION_MAX = 155;

const TITRES = new Map(Object.entries({
  'Règlement Story V': 'Règlement du serveur GTA\u00a0RP',
  "L'illégal": 'L’illégal\u00a0: gangs et organisations',
  'Le légal': 'Le légal\u00a0: métiers et entreprises',
  'Services publics': 'Services publics\u00a0: police, EMS, gouvernement',
}));

const COMPLEMENTS = new Map(Object.entries({
  'La boutique ouvre ses rayons': 'Dix exemplaires pour les modèles limités.',
  'Le bot Story V fait peau neuve': 'Découvre ce qui change.',
  'Nouveau look pour le Discord Story V': 'De nouveaux salons sont arrivés.',
  'Le wiki Story V est en ligne': 'Le bot te trouve directement le bon article.',
  'Installer FiveM et rejoindre Story V': 'Il te faut GTA\u00a0V et un micro.',
  'Relier Discord et FiveM': 'Les étapes à suivre sur PC, et quoi faire si ça bloque toujours.',
  'Comment vider le cache FiveM': 'En quatre étapes.',
  'Tickets et staff': 'Envoie un message privé au bot Story\u00a0V et prépare une preuve.',
}));

const absolue = (chemin: string) => `${SITE.url}${chemin}`;

const apercuDe = (doc: Doc) => {
  const photo = photoDe(doc);
  return existsSync(join(process.cwd(), 'public', 'og', `${photo}.jpg`)) ? photo : 'defaut';
};

const raccourcir = (texte: string) => {
  if (texte.length <= DESCRIPTION_MAX) return texte;
  return `${texte.slice(0, texte.lastIndexOf(' ', DESCRIPTION_MAX - 1)).replace(/[\s,;:.]+$/, '')}…`;
};

const descriptionDe = (doc: Doc) => {
  const debut = doc.description && !/[.!?…]$/.test(doc.description) ? `${doc.description}.` : doc.description;
  if (debut.length >= DESCRIPTION_MIN) return raccourcir(debut);
  const phrases = doc.sections
    .filter(({ html }) => !html.includes('<table'))
    .flatMap(({ text }) => typographie(text).split(/(?<=[.!?])\s+/))
    .filter((phrase) => /[.!?]$/.test(phrase));
  const plusComplete = (suites: string[]) =>
    suites
      .map((suite) => `${debut} ${suite}`.trim())
      .filter((texte) => texte.length >= DESCRIPTION_MIN && texte.length <= DESCRIPTION_MAX)
      .sort((a, b) => b.length - a.length)[0];
  return (
    plusComplete([COMPLEMENTS.get(doc.plainTitle) ?? '']) ??
    plusComplete(doc.essentiel) ??
    plusComplete(phrases) ??
    raccourcir([debut, ...doc.essentiel, ...phrases].join(' ').trim())
  );
};

export const metaDoc = (doc: Doc): Metadata => {
  const titre = TITRES.get(doc.plainTitle) ?? doc.title;
  const meta = metaPage({ titre, description: descriptionDe(doc), photo: apercuDe(doc), publieLe: doc.date });
  return /Story\sV/.test(titre) ? { ...meta, title: { absolute: titre } } : meta;
};

const AUTRES_NOMS = ['StoryV', 'Story V RP', 'StoryV RP', 'Story V FiveM', 'Story V GTA RP'];

export const ORGANISATION: Donnee = {
  '@type': 'Organization',
  '@id': absolue('/#organisation'),
  name: SITE.name,
  alternateName: AUTRES_NOMS,
  url: absolue('/'),
  logo: { '@type': 'ImageObject', url: absolue('/icon.png'), width: 512, height: 512 },
  sameAs: [SITE.discord],
};

export const SITE_WEB: Donnee = {
  '@type': 'WebSite',
  '@id': absolue('/#site'),
  name: SITE.name,
  alternateName: [...AUTRES_NOMS, 'storyvrp.fr'],
  url: absolue('/'),
  description: SITE.description,
  inLanguage: 'fr-FR',
  publisher: { '@id': ORGANISATION['@id'] },
};

export const filAriane = (etapes: Etape[], adresse: string): Donnee => ({
  '@type': 'BreadcrumbList',
  itemListElement: etapes.map(({ href, label }, rang) => ({ '@type': 'ListItem', position: rang + 1, name: label, item: absolue(href ?? adresse) })),
});

export const articleDe = (doc: Doc): Donnee => ({
  '@type': 'NewsArticle',
  headline: doc.title,
  description: descriptionDe(doc),
  image: [absolue(`/og/${apercuDe(doc)}.jpg`)],
  ...(doc.date ? { datePublished: doc.date, dateModified: doc.updated ?? doc.date } : {}),
  inLanguage: 'fr-FR',
  mainEntityOfPage: absolue(doc.href),
  author: ORGANISATION,
  publisher: ORGANISATION,
});

export const pageDeQuestions = (questions: Question[]): Donnee => ({
  '@type': 'FAQPage',
  inLanguage: 'fr-FR',
  mainEntity: questions.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

export const DonneesStructurees = ({ donnees }: { donnees: Donnee[] }) =>
  createElement('script', {
    type: 'application/ld+json',
    dangerouslySetInnerHTML: { __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': donnees }).replace(/</g, '\\u003c') },
  });
