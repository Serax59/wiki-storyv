'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { animationsLancees } from '@/lib/animations';

const HAUT = '.banniere img, .heros img, .impasse img, .comptoir__fond img, .tete-rayon img, [data-montre] img, .carte:nth-child(-n + 3) img, .vips img, .packs li:first-child img';

const attendre = (ms: number) => new Promise<void>((suite) => { setTimeout(suite, ms); });

const contenuPret = async () => {
  while (!document.querySelector('main h1')) await attendre(16);
};

const lienInterne = (cible: EventTarget | null) => {
  const lien = cible instanceof Element ? cible.closest<HTMLAnchorElement>('a[href]') : null;
  if (!lien || lien.target || lien.ariaHasPopup || lien.origin !== location.origin || lien.pathname === location.pathname || lien.pathname.startsWith('/staff')) return null;
  return lien;
};

export const Transitions = () => {
  const router = useRouter();
  const chemin = usePathname();
  const arrivee = useRef<(() => void) | null>(null);
  const enCours = useRef<ViewTransition | null>(null);

  useLayoutEffect(() => {
    arrivee.current?.();
    arrivee.current = null;
  }, [chemin]);

  useEffect(() => {
    router.prefetch(chemin.startsWith('/boutique/') ? '/' : '/boutique/');
  }, [router, chemin]);

  useEffect(() => {
    const preparer = (event: Event) => {
      const lien = lienInterne(event.target);
      if (lien) router.prefetch(lien.pathname);
    };
    const partir = (event: MouseEvent) => {
      if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.defaultPrevented) return;
      if (enCours.current && event.target === document.documentElement) {
        const { clientX, clientY } = event;
        enCours.current.finished.finally(() => {
          document.elementFromPoint(clientX, clientY)?.closest<HTMLElement>('.entete :is(a, button)')?.click();
        });
        return;
      }
      const lien = lienInterne(event.target);
      if (!lien || !document.startViewTransition || !animationsLancees()) return;
      event.preventDefault();
      const href = `${lien.pathname}${lien.search}${lien.hash}`;
      const passage = document.startViewTransition(async () => {
        const arrive = new Promise<void>((suite) => { arrivee.current = suite; });
        router.push(href);
        await Promise.race([arrive.then(contenuPret), attendre(1500)]);
        const images = [...document.querySelectorAll<HTMLImageElement>(HAUT)].filter((image) => image.getBoundingClientRect().top < innerHeight).map((image) => image.decode().catch(() => {}));
        await Promise.race([Promise.all(images), attendre(350)]);
      });
      enCours.current = passage;
      passage.ready.catch(() => {});
      passage.finished.finally(() => {
        if (enCours.current === passage) enCours.current = null;
      });
    };
    document.addEventListener('pointerover', preparer, { passive: true });
    document.addEventListener('touchstart', preparer, { passive: true });
    document.addEventListener('focusin', preparer);
    document.addEventListener('click', partir, true);
    return () => {
      document.removeEventListener('pointerover', preparer);
      document.removeEventListener('touchstart', preparer);
      document.removeEventListener('focusin', preparer);
      document.removeEventListener('click', partir, true);
    };
  }, [router]);

  return null;
};
