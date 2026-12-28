'use client';

import { useSyncExternalStore } from 'react';
import { animationsLancees, reglerAnimations, suivreAnimations } from '@/lib/animations';
import { pause, play } from './icones/traces';
import { Trace } from './Trace';

export const BoutonAnimations = () => {
  const lancees = useSyncExternalStore(suivreAnimations, animationsLancees, () => false);
  return (
    <button type="button" className="animations" aria-label={lancees ? 'Couper les animations' : 'Lancer les animations'} title={lancees ? 'Couper les animations' : 'Lancer les animations'} onClick={() => reglerAnimations(!lancees)}>
      <Trace trace={lancees ? pause : play} taille={18} />
    </button>
  );
};
