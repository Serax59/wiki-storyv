'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { couperPassage, passageAnime, passer } from '@/lib/passage';

const ATTENTE_MENU = 800;
const ATTENTE_PAGE = 500;
const ATTENTE_IMAGES = 120;
const HAUT = '.banniere img, .heros img, .impasse img, .comptoir__fond img, [data-montre] img, .carte:nth-child(-n + 3) img, .vips img, .packs li:first-child img';

const attendre = (ms: number) => new Promise<void>((suite) => { setTimeout(suite, ms); });

const contenuPret = async () => {
  while (!document.querySelector('main h1')) await attendre(16);
};

const lienInterne = (cible: EventTarget | null) => {
  const lien = cible instanceof Element ? cible.closest<HTMLAnchorElement>('a[href]') : null;
  if (!lien || lien.target || lien.ariaHasPopup || lien.origin !== location.origin || lien.pathname === location.pathname || /^\/(staff|api)/.test(lien.pathname)) return null;
  return lien;
};

export const Transitions = () => {
  const router = useRouter();
  const chemin = usePathname();
  const arrivee = useRef<{ pathname: string; suite: () => void } | null>(null);

  useLayoutEffect(() => {
    if (arrivee.current?.pathname === chemin) arrivee.current.suite();
  }, [chemin]);

  useEffect(() => {
    const etatDePage = history.state;
    const garderEtat = () => {
      if (!history.state) history.replaceState(etatDePage, '');
    };
    window.addEventListener('hashchange', garderEtat);
    return () => window.removeEventListener('hashchange', garderEtat);
  }, [chemin]);

  useEffect(() => {
    const minuteur = setTimeout(() => {
      document.querySelectorAll<HTMLAnchorElement>('.entete a[href]').forEach((lien) => lienInterne(lien) && router.prefetch(lien.pathname));
    }, ATTENTE_MENU);
    return () => clearTimeout(minuteur);
  }, [router, chemin]);

  useEffect(() => {
    const preparer = (event: Event) => {
      const lien = lienInterne(event.target);
      if (lien) router.prefetch(lien.pathname);
    };
    const partir = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      if (event.target === document.documentElement) {
        couperPassage();
        document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('a, button, label, summary, input')?.click();
        return;
      }
      const lien = lienInterne(event.target);
      if (!lien || !passageAnime()) return;
      event.preventDefault();
      const href = `${lien.pathname}${lien.search}${lien.hash}`;
      const { pathname } = lien;
      passer(async () => {
        const arrive = new Promise<void>((suite) => { arrivee.current = { pathname, suite }; });
        router.push(href, { scroll: !lien.closest('.plan, .voisins') });
        await Promise.race([arrive.then(contenuPret), attendre(ATTENTE_PAGE)]);
        const images = [...document.querySelectorAll<HTMLImageElement>(HAUT)].filter((image) => image.getBoundingClientRect().top < innerHeight).map((image) => image.decode().catch(() => {}));
        await Promise.race([Promise.all(images), attendre(ATTENTE_IMAGES)]);
      });
    };
    document.addEventListener('pointerover', preparer, { passive: true });
    document.addEventListener('touchstart', preparer, { passive: true });
    document.addEventListener('focusin', preparer);
    document.addEventListener('pointerdown', couperPassage, true);
    document.addEventListener('click', partir, true);
    return () => {
      document.removeEventListener('pointerover', preparer);
      document.removeEventListener('touchstart', preparer);
      document.removeEventListener('focusin', preparer);
      document.removeEventListener('pointerdown', couperPassage, true);
      document.removeEventListener('click', partir, true);
    };
  }, [router]);

  return null;
};
