'use client';

import { useEffect, useState } from 'react';
import { check, link } from '../icones/traces';
import { Trace } from '../Trace';

export const CopierLien = ({ ancre, titre }: { ancre: string; titre: string }) => {
  const [copie, setCopie] = useState(false);

  useEffect(() => {
    if (!copie) return;
    const minuterie = setTimeout(() => setCopie(false), 2000);
    return () => clearTimeout(minuterie);
  }, [copie]);

  const copier = async () => {
    const adresse = new URL(`#${ancre}`, window.location.href);
    await navigator.clipboard.writeText(adresse.href);
    setCopie(true);
  };

  return (
    <button type="button" className="copier" onClick={copier} aria-label={`Copier le lien vers ${titre}`} data-copie={copie || undefined}>
      <Trace trace={copie ? check : link} />
      <span className="copier__bulle" role="status">
        {copie && 'Lien copié'}
      </span>
    </button>
  );
};
