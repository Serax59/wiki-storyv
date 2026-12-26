'use client';

import { useEffect, useId, useRef, type MouseEvent, type ReactNode } from 'react';
import { x } from './icones/traces';
import { GriffesPage } from './GriffesPage';
import { Trace } from './Trace';

type Props = { ouverte: boolean; onFermer: () => void; titre: ReactNode; titreCache?: boolean; taille?: 'normale' | 'large'; className?: string; children: ReactNode };

export const Fenetre = ({ ouverte, onFermer, titre, titreCache = false, taille = 'normale', className = '', children }: Props) => {
  const fenetre = useRef<HTMLDialogElement>(null);
  const idTitre = useId();

  useEffect(() => {
    const boite = fenetre.current!;
    if (ouverte && !boite.open) boite.showModal();
    if (!ouverte && boite.open) boite.close();
  }, [ouverte]);

  const fermerDehors = (event: MouseEvent) => {
    if (event.target !== fenetre.current) return;
    event.preventDefault();
    onFermer();
  };

  return (
    <dialog ref={fenetre} className={`fenetre fenetre--${taille} ${className}`.trim()} aria-labelledby={idTitre} onClose={onFermer} onMouseDown={fermerDehors}>
      <div className="fenetre__corps">
        <div className={titreCache ? 'fenetre__tete fenetre__tete--nue' : 'fenetre__tete'}>
          <h2 id={idTitre} className={titreCache ? 'sr-only' : undefined}>
            {titre}
          </h2>
          <button type="button" className="bouton-icone" aria-label="Fermer" onClick={onFermer}>
            <Trace trace={x} taille={22} />
          </button>
        </div>
        <div className="fenetre__contenu">{children}</div>
        <GriffesPage className="fenetre__griffe" sizes="150px" />
      </div>
    </dialog>
  );
};
