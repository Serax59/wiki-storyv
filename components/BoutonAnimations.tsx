'use client';

import { useSyncExternalStore } from 'react';
import { animationsLancees, reglerAnimations, suivreAnimations } from '@/lib/animations';
import { pause, play } from './icones/traces';
import { Trace } from './Trace';

export const BoutonAnimations = ({ className = '' }: { className?: string }) => {
  const lancees = useSyncExternalStore(suivreAnimations, animationsLancees, () => true);
  return (
    <button type="button" className={`animations ${className}`.trim()} data-lancees={lancees} onClick={() => reglerAnimations(!lancees)}>
      <Trace trace={lancees ? pause : play} taille={18} /> {lancees ? 'Couper les animations' : 'Lancer les animations'}
    </button>
  );
};
