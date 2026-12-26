'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { hitsIn, type Hit } from '@/lib/search';
import { withBase } from '@/lib/site';
import './repere.css';

type Cible = { chemin: string; ancre: string; requete: string };
type Bloc = { element: HTMLElement; textes: Text[] };

const BLOCS = 'h1, h2, h3, h4, p, li, td, th, dt, dd, blockquote, figcaption';
const HORS_TEXTE = 'nav, aside, button, script, style, .sr-only, .banniere__meta, [aria-hidden="true"]';
const SIGNAL = 'recherche:viser';
const NOM = 'repere';

let attendue: Cible | null = null;

const sansBarre = (chemin: string) => chemin.replace(/\/+$/, '');

export const viser = (href: string, requete: string) => {
  const [chemin = '', ancre = ''] = href.split('#');
  attendue = { chemin: sansBarre(withBase(chemin)), ancre, requete };
  window.dispatchEvent(new Event(SIGNAL));
};

const lireBlocs = (racine: Element) => {
  const blocs = new Map<HTMLElement, Text[]>();
  const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
  while (marcheur.nextNode()) {
    const texte = marcheur.currentNode as Text;
    const element = texte.parentElement!.closest<HTMLElement>(BLOCS);
    if (!element || !racine.contains(element) || texte.parentElement!.closest(HORS_TEXTE)) continue;
    blocs.set(element, [...(blocs.get(element) ?? []), texte]);
  }
  return [...blocs].map(([element, textes]): Bloc => ({ element, textes }));
};

const garderLesMeilleurs = (trouves: Hit[][]) => {
  const sommets = new Map<number, number>();
  for (const { rank, quality } of trouves.flat()) sommets.set(rank, Math.max(sommets.get(rank) ?? 0, quality));
  return { termes: sommets.size, mots: trouves.map((mots) => mots.filter(({ rank, quality }) => quality === sommets.get(rank))) };
};

const couverture = (mots: Hit[]) => new Set(mots.map(({ rank }) => rank)).size;

const placer = (textes: Text[], position: number, fin: boolean): [Text, number] => {
  let reste = position;
  for (const texte of textes) {
    if (reste < texte.length || (fin && reste === texte.length)) return [texte, reste];
    reste -= texte.length;
  }
  const dernier = textes.at(-1)!;
  return [dernier, dernier.length];
};

const surligner = (blocs: Bloc[], mots: Hit[][]) => {
  if (!('highlights' in CSS)) return;
  const etendues = blocs.flatMap(({ textes }, i) =>
    mots[i]!.map(({ start, end }) => {
      const etendue = new Range();
      etendue.setStart(...placer(textes, start, false));
      etendue.setEnd(...placer(textes, end, true));
      return etendue;
    }),
  );
  CSS.highlights.set(NOM, new Highlight(...etendues));
};

const effacer = () => {
  document.querySelector('[data-repere]')?.removeAttribute('data-repere');
  if ('highlights' in CSS) CSS.highlights.delete(NOM);
};

const montrer = ({ ancre, requete }: Cible) => {
  const page = document.getElementById('contenu')!;
  const racine = (ancre && document.getElementById(ancre)) || page;
  if (racine instanceof HTMLDetailsElement) racine.open = true;
  const blocs = lireBlocs(racine);
  const { termes, mots } = garderLesMeilleurs(hitsIn(blocs.map(({ textes }) => textes.map(({ data }) => data).join('')), requete));
  if (!termes) return;
  surligner(blocs, mots);
  const rangs = blocs.map((_, rang) => rang).filter((rang) => mots[rang]!.length);
  const titre = rangs.find((rang) => blocs[rang]!.element.matches('h1') && couverture(mots[rang]!) === termes);
  if (titre !== undefined) return;
  const candidats = rangs.filter((rang) => !blocs[rang]!.element.closest('.banniere'));
  const [choisi] = candidats.sort((a, b) => couverture(mots[b]!) - couverture(mots[a]!) || a - b);
  if (choisi === undefined) return;
  const { element } = blocs[choisi]!;
  const repli = element.closest('details');
  if (repli) repli.open = true;
  const marque = element.closest<HTMLElement>('tr') ?? element;
  marque.dataset.repere = '';
  marque.scrollIntoView({ block: 'center' });
};

export const Repere = () => {
  const chemin = usePathname();

  useEffect(() => {
    let image = 0;
    const essayer = () => {
      if (!attendue || attendue.chemin !== sansBarre(window.location.pathname)) return;
      const cible = attendue;
      attendue = null;
      effacer();
      image = requestAnimationFrame(() => {
        image = requestAnimationFrame(() => montrer(cible));
      });
    };
    const surTouche = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') effacer();
    };
    effacer();
    essayer();
    window.addEventListener(SIGNAL, essayer);
    window.addEventListener('keydown', surTouche);
    return () => {
      cancelAnimationFrame(image);
      window.removeEventListener(SIGNAL, essayer);
      window.removeEventListener('keydown', surTouche);
    };
  }, [chemin]);

  return null;
};
