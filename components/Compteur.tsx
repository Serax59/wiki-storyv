'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export const Compteur = () => {
  const page = usePathname();

  useEffect(() => {
    const { doNotTrack, globalPrivacyControl } = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (doNotTrack === '1' || globalPrivacyControl || page.startsWith('/staff')) return;
    const cle = crypto.randomUUID();
    const { timeZone: fuseau } = Intl.DateTimeFormat().resolvedOptions();
    let debut = performance.now();
    let duree = 0;
    const envoyer = () => navigator.sendBeacon('/api/visite', JSON.stringify({ cle, page, fuseau, duree }));
    const quitter = () => {
      duree += (performance.now() - debut) / 1000;
      envoyer();
    };
    const changer = () => {
      if (document.hidden) quitter();
      else debut = performance.now();
    };
    if (!document.hidden) envoyer();
    document.addEventListener('visibilitychange', changer);
    return () => {
      document.removeEventListener('visibilitychange', changer);
      if (!document.hidden) quitter();
    };
  }, [page]);

  return null;
};
