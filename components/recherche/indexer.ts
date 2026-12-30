import { ancreDe } from '@/lib/ancre';
import { campDe, type Camp } from '@/lib/camp';
import { searchEntries, type SearchEntry } from '@/lib/search';
import { FAQ, SITE, withBase } from '@/lib/site';
import type { Objet } from '@/lib/visuels';

export type PageConnue = { href: string; objet: Objet; rubrique: string };
export type Groupe = PageConnue & { titre: string; camp: Camp; passages: SearchEntry[] };

const PASSAGES_MAX = 3;
const GROUPES_MAX = 8;
const PAGE_FAQ = '/faq/';

const HORS_INDEX: (PageConnue & { titre: string; texte: string })[] = [
  { href: PAGE_FAQ, objet: 'telephone', rubrique: 'FAQ', titre: 'Questions fréquentes', texte: '' },
  {
    href: '/recrutements/',
    objet: 'contrat',
    rubrique: 'Staff',
    titre: 'Recrutements du staff',
    texte: 'Modération IG et Modération Discord : choisis ton poste et remplis le formulaire sur le site. Dossier refusé : tu peux repostuler après 7 jours.',
  },
  { href: '/quiz/', objet: 'des', rubrique: 'Quiz', titre: 'Es-tu prêt à entrer en ville ?', texte: 'Quiz : des mises en situation tirées du règlement.' },
  {
    href: '/confidentialite/',
    objet: 'cadenas',
    rubrique: 'Site',
    titre: 'Confidentialité',
    texte: 'Aucun cookie, aucun compte à créer. Ce qu’on compte quand tu visites le site, et comment ne pas être compté.',
  },
];

const entree = (href: string, title: string, text: string, reste: Partial<SearchEntry> = {}): SearchEntry => ({
  href,
  title,
  text,
  category: '',
  description: '',
  sectionTitles: [],
  ...reste,
});

let enCours: Promise<SearchEntry[]> | null = null;

const telecharger = async () => {
  const reponse = await fetch(withBase('/search/search_index.json'));
  if (!reponse.ok) throw new Error(`index ${reponse.status}`);
  const { docs }: { docs: { location: string; title: string; text: string }[] } = await reponse.json();
  return [
    ...docs.map(({ location, title, text }) => {
      const [page, ...section] = title.split(' › ');
      return section.length ? entree(location.slice(SITE.url.length), section.join(' › '), text, { sectionTitles: [page!] }) : entree(location.slice(SITE.url.length), title, text);
    }),
    ...HORS_INDEX.map(({ href, titre, texte }) => entree(href, titre, texte)),
    ...FAQ.map(({ q, a }) => entree(`${PAGE_FAQ}#${ancreDe(q)}`, q, a, { question: true })),
  ];
};

export const chargerIndex = () => {
  enCours ??= telecharger().catch((erreur) => {
    enCours = null;
    throw erreur;
  });
  return enCours;
};

const repondSeul = (passage: SearchEntry, requete: string) => searchEntries([{ ...passage, sectionTitles: [] }], requete).length > 0;

export const grouper = (entrees: SearchEntry[], requete: string, pages: PageConnue[]) => {
  const groupes = new Map<string, Groupe>();
  for (const resultat of searchEntries(entrees, requete)) {
    const [href = '', ancre] = resultat.href.split('#');
    let groupe = groupes.get(href);
    if (!groupe) {
      if (groupes.size === GROUPES_MAX) continue;
      const { objet, rubrique } = [...pages, ...HORS_INDEX].find((page) => page.href === href) ?? { objet: 'livre' as const, rubrique: '' };
      groupe = { href, objet, rubrique, camp: campDe(href), titre: entrees.find((page) => page.href === href)?.title ?? resultat.title, passages: [] };
      groupes.set(href, groupe);
    }
    if (ancre && groupe.passages.length < PASSAGES_MAX && repondSeul(resultat, requete)) groupe.passages.push(resultat);
  }
  return [...groupes.values()];
};
