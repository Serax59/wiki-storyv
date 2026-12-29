import objets from './objets.json';

export type Objet = keyof typeof objets;

export type FicheObjet = { l: number; h: number; largeurs: number[]; camps: string[] };

export const OBJETS = objets as Record<Objet, FicheObjet>;

export const VISUELS: Record<string, Objet> = {
  accueil: 'cles',
  hero: 'cles',
  final: 'cles',
  wiki: 'cles',
  recrutement: 'contrat',
  faq: 'telephone',
  perdu: 'cadenas',
  quiz: 'des',
  guides: 'molette',
  historique: 'montre',
  actualites: 'journal',
  defaut: 'livre',
  'ville-legal': 'mallette',
  'ville-illegal': 'billets',
  'ville-services': 'insigne',
  'regle-index': 'livre',
  'regle-general': 'contrat',
  'regle-rp': 'passeport',
  'regle-lexique': 'radio',
  'regle-lois': 'maillet',
  'regle-illegal': 'cagoule',
  'regle-braquages': 'piedbiche',
  'regle-gangs': 'bombe',
  'regle-discord': 'casque',
  'regle-sanctions': 'menottes',
  'regle-zones': 'cadenas',
  'regle-mort': 'stetho',
  'regle-argent': 'billets',
  'regle-poursuites': 'cles',
  'regle-fusillades': 'radio',
  'regle-trafics': 'telephone',
  'regle-entreprises': 'cafe',
  'regle-police': 'menottes',
  'regle-ems': 'stetho',
  'regle-wiki-reglement': 'livre',
  'guide-installer-fivem': 'fivem',
  'guide-relier-discord': 'casque',
  'guide-vider-cache': 'molette',
  'guide-premiers-pas': 'passeport',
  'guide-bases-rp': 'des',
  'guide-tickets': 'radio',
  'news-bot': 'megaphone',
  'news-discord': 'casque',
  'news-wiki': 'livre',
  'news-boutique': 'cles',
  'news-recrutement': 'micro',
  'news-site': 'journal',
};

export const objetDe = (nom: string): Objet | undefined => {
  if (Object.hasOwn(VISUELS, nom)) return VISUELS[nom];
  return Object.hasOwn(OBJETS, nom) ? (nom as Objet) : undefined;
};
