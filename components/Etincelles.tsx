'use client';

import { useEffect, useRef } from 'react';
import { animationsLancees, suivreAnimations } from '@/lib/animations';
import { allumer } from '@/lib/brasier';

export const Etincelles = ({ griffures = false }: { griffures?: boolean }) => {
  const toile = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let eteindre = () => {};
    const suivre = () => {
      eteindre();
      eteindre = allumer(toile.current!, { griffures, fixe: !animationsLancees() });
    };
    suivre();
    const oublier = suivreAnimations(suivre);
    return () => {
      oublier();
      eteindre();
    };
  }, [griffures]);

  return <canvas ref={toile} className="etincelles" aria-hidden="true" />;
};
