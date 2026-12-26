'use client';

import { useCallback, useEffect, useState, type ComponentType, type MouseEvent } from 'react';
import { withBase } from '@/lib/site';
import { Lien } from '../Lien';
import { Trace } from '../Trace';
import { search } from '../icones/traces';
import type { PropsRecherche } from './FenetreRecherche';
import type { PageConnue } from './indexer';
import './scene.css';
import './recherche.css';

const PAGE_DE_SECOURS = '/wiki/#recherche';

const importer = () => import('./FenetreRecherche');

const preparer = () => {
  importer().catch(() => undefined);
};

export const BoutonRecherche = ({ pages }: { pages: PageConnue[] }) => {
  const [Fenetre, setFenetre] = useState<ComponentType<PropsRecherche> | null>(null);
  const [ouverte, setOuverte] = useState(false);
  const fermer = useCallback(() => setOuverte(false), []);

  const ouvrir = useCallback(() => {
    setOuverte(true);
    importer().then(
      ({ FenetreRecherche }) => setFenetre(() => FenetreRecherche),
      () => window.location.assign(withBase(PAGE_DE_SECOURS)),
    );
  }, []);

  useEffect(() => {
    const surTouche = (event: KeyboardEvent) => {
      const raccourci = event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey);
      const enSaisie = (event.target as Element).closest('input, textarea, select, [contenteditable]');
      const barre = event.key === '/' && !enSaisie && !document.getElementById('champ-recherche');
      if (!raccourci && !barre) return;
      event.preventDefault();
      if (!document.querySelector('dialog[open]')) ouvrir();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [ouvrir]);

  return (
    <>
      <Lien
        href={PAGE_DE_SECOURS}
        className="entete__recherche"
        aria-haspopup="dialog"
        aria-keyshortcuts="Control+K /"
        onPointerEnter={preparer}
        onFocus={preparer}
        onClick={(event: MouseEvent) => {
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          ouvrir();
        }}
      >
        <Trace trace={search} taille={22} />
        <span className="sr-only">Rechercher</span>
      </Lien>
      {Fenetre && <Fenetre ouverte={ouverte} onFermer={fermer} pages={pages} />}
    </>
  );
};
