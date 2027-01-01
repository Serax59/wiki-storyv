import type { Metadata } from 'next';
import { MEMBRES } from './membres';


export const SITE = {
  name: 'Story V',
  title: 'Story V | Serveur GTA RP français sur FiveM',
  description:
    'Story V est un serveur GTA RP français sur FiveM. Wiki officiel\u00a0: règlement, guides pour débuter, légal, illégal et services publics.',
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://storyvrp.fr',
  discord: 'https://discord.gg/storyv',
  offres: 'https://discord.gg/TZwAuqecZ5',
  fivem: 'https://fivem.net',
  openingDate: null as string | null,
};

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export const withBase = (path: string) => (path.startsWith('/') ? `${BASE_PATH}${path}` : path);

export const NAV: { href?: string; label: string }[] = [
  { href: '/', label: 'Accueil' },
  { href: '/wiki/', label: 'Wiki' },
  { href: '/guides/', label: 'Guides' },
  { href: '/actualites/', label: 'Actualités' },
  { href: '/recrutements/', label: 'Recrutements' },
  { href: '/faq/', label: 'FAQ' },
  { href: '/boutique/', label: 'Boutique' },
];

export const PHOTO_PAR_CATEGORIE: Record<string, string> = {
  Règlement: 'regle-index',
  'Services publics': 'ville-services',
  Légal: 'ville-legal',
  Illégal: 'ville-illegal',
};

export const photoDe = (page: { image: string | null; category: string }) =>
  page.image?.replace(/\.\w+$/, '') ?? (Object.hasOwn(PHOTO_PAR_CATEGORIE, page.category) ? PHOTO_PAR_CATEGORIE[page.category]! : 'defaut');

type Apercu = { titre: string; description: string; photo: string; publieLe?: string | null };

export const metaPage = ({ titre, description, photo, publieLe }: Apercu): Metadata => ({
  title: titre,
  description,
  alternates: { canonical: './' },
  openGraph: {
    ...(publieLe ? { type: 'article', publishedTime: publieLe } : { type: 'website' }),
    siteName: SITE.name,
    locale: 'fr_FR',
    url: './',
    images: [{ url: withBase(`/og/${photo}.jpg`), width: 1200, height: 630, alt: titre }],
  },
});

export type Question = { q: string; a: string; lien?: { href: string; texte: string } };

export const FAQ: Question[] = [
  {
    q: 'Story V, StoryV, Story V RP\u00a0: c’est le même serveur\u00a0?',
    a: 'Oui. Story V est un serveur GTA RP français sur FiveM. Son site officiel est storyvrp.fr et son Discord discord.gg/storyv.',
    lien: { href: SITE.discord, texte: 'Rejoindre le Discord' },
  },
  {
    q: 'Story V est-il gratuit\u00a0?',
    a: 'Oui. FiveM et le serveur sont gratuits. GTA\u00a0V sur PC\u00a0? La ville t’est ouverte.',
    lien: { href: '/guides/installer-fivem/', texte: 'Installer FiveM' },
  },
  {
    q: 'Faut-il passer une whitelist\u00a0?',
    a: 'Non. Rejoins le Discord, accepte le règlement et relie ton compte Discord à FiveM\u00a0: c’est tout.',
    lien: { href: '/guides/relier-discord/', texte: 'Relier Discord et FiveM' },
  },
  {
    q: 'Quand ouvre le serveur\u00a0?',
    a: 'La date sera annoncée dans le salon Ouverture du Discord.',
    lien: { href: SITE.discord, texte: 'Rejoindre le Discord' },
  },
  {
    q: 'Comment avoir un groupe illégal\u00a0?',
    a: `Sur dossier, dans le salon Offres-Illégales du Discord\u00a0: clique sur «\u00a0Reprendre\u00a0», colle le lien de ton dossier et ajoute tes membres. Il te faut ${MEMBRES}.`,
    lien: { href: '/wiki/illegal/', texte: 'Découvrir l’illégal' },
  },
  {
    q: 'Comment rejoindre l’équipe\u00a0?',
    a: 'Le staff recrute\u00a0: choisis ton poste sur la page Recrutements et remplis le formulaire.',
    lien: { href: '/recrutements/', texte: 'Voir les recrutements' },
  },
  {
    q: 'J’ai perdu des objets à cause d’un bug, je fais quoi\u00a0?',
    a: 'Envoie un message privé au bot Story V, choisis Remboursement et joins une preuve vidéo.',
    lien: { href: '/guides/tickets/', texte: 'Ouvrir un ticket' },
  },
];

export const STAFF_API = (process.env.NEXT_PUBLIC_STAFF_API ?? '').replace(/\/$/, '');
