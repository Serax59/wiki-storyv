'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect } from 'react';

const MENU_A_GAUCHE = '(min-width: 1280px)';

let depart: { vers: string; page: number; menu: number } | null = null;

export const GarderPlace = () => {
  const chemin = usePathname();

  useLayoutEffect(() => {
    const menu = document.querySelector('.plan__cadre')!;
    const actif = menu.querySelector<HTMLElement>('[aria-current]')!;
    const arrivee = depart?.vers === chemin ? depart : null;
    depart = null;
    menu.scrollTop = Math.min(actif.offsetTop, Math.max(arrivee?.menu ?? 0, actif.offsetTop + actif.offsetHeight - menu.clientHeight));
    if (!arrivee) return;
    const repere = document.querySelector(matchMedia(MENU_A_GAUCHE).matches ? '.article__corps' : '.banniere h1')!;
    const debut = repere.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(repere).scrollMarginTop);
    scrollTo({ top: Math.min(arrivee.page, debut), behavior: 'instant' });
  }, [chemin]);

  useEffect(() => {
    const noter = ({ target }: MouseEvent) => {
      if (target === document.documentElement) return;
      const lien = (target as Element).closest<HTMLAnchorElement>('.plan a, .voisins a');
      depart = lien && { vers: lien.pathname, page: scrollY, menu: document.querySelector('.plan__cadre')!.scrollTop };
    };
    const garderGroupe = ({ target }: MouseEvent) => {
      const groupe = (target as Element).closest('.plan summary');
      if (!groupe || matchMedia(MENU_A_GAUCHE).matches) return;
      const avant = groupe.getBoundingClientRect().top;
      requestAnimationFrame(() => scrollBy({ top: groupe.getBoundingClientRect().top - avant, behavior: 'instant' }));
    };
    const oublier = () => { depart = null; };
    document.addEventListener('click', noter, true);
    document.addEventListener('click', garderGroupe);
    window.addEventListener('popstate', oublier);
    return () => {
      document.removeEventListener('click', noter, true);
      document.removeEventListener('click', garderGroupe);
      window.removeEventListener('popstate', oublier);
    };
  }, []);

  return null;
};
