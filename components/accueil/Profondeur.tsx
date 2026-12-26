'use client';

import { useEffect, useRef } from 'react';
import { animationsLancees, suivreAnimations } from '@/lib/animations';

export const Profondeur = () => {
  const repere = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const scene = repere.current!.parentElement!;
    const permis = window.matchMedia('(hover: hover) and (pointer: fine)');
    let image = 0;
    let x = 0;
    let y = 0;

    const poser = () => {
      image = 0;
      scene.style.setProperty('--dx', x.toFixed(3));
      scene.style.setProperty('--dy', y.toFixed(3));
    };
    const demander = () => {
      image ||= requestAnimationFrame(poser);
    };
    const suivre = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !permis.matches || !animationsLancees()) return;
      x = (e.clientX / window.innerWidth) * 2 - 1;
      y = (e.clientY / window.innerHeight) * 2 - 1;
      demander();
    };
    const recentrer = () => {
      x = 0;
      y = 0;
      demander();
    };

    scene.addEventListener('pointermove', suivre, { passive: true });
    scene.addEventListener('pointerleave', recentrer);
    permis.addEventListener('change', recentrer);
    const oublier = suivreAnimations(recentrer);
    return () => {
      oublier();
      cancelAnimationFrame(image);
      scene.removeEventListener('pointermove', suivre);
      scene.removeEventListener('pointerleave', recentrer);
      permis.removeEventListener('change', recentrer);
    };
  }, []);

  return <span ref={repere} hidden />;
};
