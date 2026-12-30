'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const RELEVE = 60_000;
let arrivee = true;

const refuse = () => {
  const { doNotTrack, globalPrivacyControl } = navigator as Navigator & { globalPrivacyControl?: boolean };
  return doNotTrack === '1' || Boolean(globalPrivacyControl) || location.pathname.startsWith('/staff');
};

const lienDepart = () => (URL.canParse(document.referrer) ? new URL(document.referrer) : null);

const provenance = () => {
  const de = new URLSearchParams(location.search).get('de');
  const depart = lienDepart();
  return de ?? (depart?.host === location.host ? null : (depart?.hostname ?? ''));
};

const envoyer = (corps: object) => navigator.sendBeacon('/api/visite', JSON.stringify({ source: null, pilote: navigator.webdriver, ...corps }));

export const Compteur = () => {
  const page = usePathname();

  useEffect(() => {
    if (refuse()) return;
    const source = arrivee ? provenance() : null;
    arrivee = false;
    if (document.querySelector('.impasse')) {
      const depart = lienDepart();
      envoyer({ introuvable: true, page: location.pathname, depuis: depart?.host === location.host ? depart.pathname : null, source });
      return;
    }
    const cle = crypto.randomUUID();
    const { timeZone: fuseau } = Intl.DateTimeFormat().resolvedOptions();
    let debut = performance.now();
    let duree = 0;
    const relever = (parti: boolean) => {
      const maintenant = performance.now();
      duree += (maintenant - debut) / 1000;
      debut = maintenant;
      envoyer({ cle, page, fuseau, duree, source, parti });
    };
    const changer = () => {
      if (document.hidden) relever(true);
      else {
        debut = performance.now();
        relever(false);
      }
    };
    if (!document.hidden) relever(false);
    const horloge = setInterval(() => !document.hidden && relever(false), RELEVE);
    document.addEventListener('visibilitychange', changer);
    return () => {
      clearInterval(horloge);
      document.removeEventListener('visibilitychange', changer);
      if (!document.hidden) relever(true);
    };
  }, [page]);

  useEffect(() => {
    if (refuse()) return;
    const cliquer = ({ target }: MouseEvent) => {
      const cible = target instanceof Element ? target.closest<HTMLElement>('a[href^="https://discord.gg/"]:not([aria-haspopup]), [data-article]') : null;
      if (cible) envoyer(cible.dataset.article ? { clic: 'article', article: cible.dataset.article } : { clic: 'discord' });
    };
    document.addEventListener('click', cliquer, true);
    return () => document.removeEventListener('click', cliquer, true);
  }, []);

  return null;
};
