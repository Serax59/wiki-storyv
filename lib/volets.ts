import { getDocs, type Doc } from './content';

export type Volet = { titre: string; pages: Doc[] };

const RANGEMENT = [
  { titre: 'Pour tout le monde', categorie: 'Règlement', chemins: ['reglement', 'reglement/general', 'reglement/rp', 'reglement/zones', 'reglement/mort-rp', 'reglement/argent', 'reglement/lexique', 'reglement/discord', 'reglement/sanctions'] },
  { titre: 'Côté légal', categorie: 'Légal', chemins: ['legal', 'reglement/entreprises'] },
  { titre: 'Côté illégal', categorie: 'Illégal', chemins: ['illegal', 'reglement/illegal', 'reglement/gangs', 'reglement/braquages', 'reglement/poursuites', 'reglement/fusillades', 'reglement/trafics'] },
  { titre: 'Services publics', categorie: 'Services publics', chemins: ['services-publics', 'reglement/police', 'reglement/ems', 'reglement/lois-justice'] },
];

const RANGES = new Set(RANGEMENT.flatMap(({ chemins }) => chemins));

export const getVolets = (): Volet[] => {
  const docs = getDocs('wiki');
  return RANGEMENT.map(({ titre, categorie, chemins }) => ({
    titre,
    pages: [
      ...chemins.flatMap((chemin) => docs.filter(({ slug }) => slug.join('/') === chemin)),
      ...docs.filter(({ slug, category }) => !RANGES.has(slug.join('/')) && (RANGEMENT.some((volet) => volet.categorie === category) ? category === categorie : categorie === 'Règlement')),
    ],
  })).filter(({ pages }) => pages.length > 0);
};

export const nomCourt = (page: Doc) => (page.slug.length > 1 ? page.card : 'Présentation');
