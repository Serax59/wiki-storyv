'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const SEUIL = 12;

export const EtatEntete = () => {
  const chemin = usePathname();

  useEffect(() => {
    const entete = document.querySelector<HTMLElement>('.entete')!;
    const suivre = () => entete.toggleAttribute('data-plein', window.scrollY > SEUIL);
    suivre();
    window.addEventListener('scroll', suivre, { passive: true });
    return () => window.removeEventListener('scroll', suivre);
  }, [chemin]);

  return null;
};
