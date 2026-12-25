export const SITE = {
  name: 'Story V',
  title: 'Story V | Serveur GTA RP français sur FiveM',
  description:
    "Story V est un serveur GTA RP français sur FiveM. Wiki officiel : règlement, guides pour débuter, légal, illégal et services publics.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://wiki.storyvrp.fr',
  discord: 'https://discord.gg/storyv',
  fivem: 'https://fivem.net',
  /** Date d'ouverture au format ISO (ex. '2027-01-10T20:00:00+01:00'), ou null si elle n'est pas encore annoncée. */
  openingDate: null as string | null,
};

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** Ajoute le basePath à un chemin interne du site (images, liens bruts). */
export const withBase = (path: string) => (path.startsWith('/') ? `${BASE_PATH}${path}` : path);

export const NAV = [
  { href: '/actualites/', label: 'Actualités' },
  { href: '/guides/', label: 'Guides' },
  { href: '/wiki/', label: 'Wiki' },
  { href: '/recrutements/', label: 'Recrutements' },
];

export const FAQ = [
  { q: 'Story V est-il gratuit ?', a: "Oui. FiveM est gratuit et le serveur aussi. Il te faut seulement une copie de GTA V sur PC." },
  { q: 'Faut-il passer une whitelist ?', a: "Non. Rejoins le Discord, accepte le règlement et relie ton compte Discord à FiveM : c'est tout." },
  { q: 'Quand ouvre le serveur ?', a: "La date est annoncée sur le Discord. Rejoins-le pour être prévenu en premier." },
  { q: 'Comment créer un groupe illégal ?', a: "Sur dossier, en ticket sur le Discord : histoire, 4 membres minimum, territoire visé. Tout le monde part de zéro." },
  { q: "Comment rejoindre l'équipe ?", a: "Le staff recrute : toutes les infos sont sur la page Recrutements." },
  { q: "J'ai perdu des objets à cause d'un bug, je fais quoi ?", a: "Ouvre un ticket Remboursement sur le Discord avec une preuve vidéo." },
];

/**
 * Adresse de l'API de l'Espace staff (serveur Node sur le VPS, voir staff-api/), sans / final.
 * Ex. 'https://wiki.storyvrp.fr/api'. Vide = Espace staff pas encore branché.
 */
export const STAFF_API = (process.env.NEXT_PUBLIC_STAFF_API ?? '').replace(/\/$/, '');
