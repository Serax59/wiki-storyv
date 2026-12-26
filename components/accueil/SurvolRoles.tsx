'use client';

import { useEffect, useRef } from 'react';

const DIRECT = 30;
const VERS_LA_SCENE = 140;
const PREPARATION = 600;

const preparer = async (section: HTMLElement) => {
  if (!matchMedia('(min-width: 1024px)').matches) return;
  const images = [...section.querySelectorAll<HTMLImageElement>('.roles__fonds img, .role__objet img')];
  for (const image of images) image.loading = 'eager';
  await Promise.allSettled(images.map((image) => image.decode()));
  section.dataset.prepare = '';
  window.setTimeout(() => delete section.dataset.prepare, PREPARATION);
};

export const SurvolRoles = () => {
  const repere = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const noms = repere.current!.parentElement!;
    const section = noms.closest<HTMLElement>('.roles')!;
    let minuterie = 0;
    let vise: HTMLInputElement | null = null;

    const approche = new IntersectionObserver(
      ([entree]) => {
        if (!entree!.isIntersecting) return;
        approche.disconnect();
        void preparer(section);
      },
      { rootMargin: '500px' },
    );
    approche.observe(section);

    const suivre = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || (!e.movementX && !e.movementY)) return;
      const nom = (e.target as Element).closest('label')?.querySelector('input') ?? null;
      if (nom === vise) return;
      vise = nom;
      clearTimeout(minuterie);
      if (!nom || nom.checked) return;
      minuterie = window.setTimeout(
        () => {
          nom.checked = true;
        },
        e.movementX > Math.abs(e.movementY) ? VERS_LA_SCENE : DIRECT,
      );
    };
    const quitter = () => {
      clearTimeout(minuterie);
      vise = null;
    };

    noms.addEventListener('pointermove', suivre, { passive: true });
    noms.addEventListener('pointerleave', quitter);
    return () => {
      approche.disconnect();
      clearTimeout(minuterie);
      noms.removeEventListener('pointermove', suivre);
      noms.removeEventListener('pointerleave', quitter);
    };
  }, []);

  return <span ref={repere} hidden />;
};
