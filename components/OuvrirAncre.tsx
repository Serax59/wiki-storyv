'use client';

import { useEffect } from 'react';

const ouvrir = () => {
  const cible = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
  if (!(cible instanceof HTMLDetailsElement)) return;
  const faq = cible.closest('.faq')!;
  faq.toggleAttribute('data-direct', true);
  cible.open = true;
  requestAnimationFrame(() => {
    cible.scrollIntoView({ behavior: 'instant' });
    requestAnimationFrame(() => faq.removeAttribute('data-direct'));
  });
};

export const OuvrirAncre = () => {
  useEffect(() => {
    ouvrir();
    window.addEventListener('hashchange', ouvrir);
    return () => window.removeEventListener('hashchange', ouvrir);
  }, []);
  return null;
};
