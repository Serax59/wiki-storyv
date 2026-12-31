'use client';

import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { animationsLancees } from '@/lib/animations';
import type { OutlineItem } from './Editor';

type Props = { items: OutlineItem[]; editorRef: RefObject<HTMLDivElement | null> };

export const Plan = ({ items, editorRef }: Props) => {
  const idTitre = useId();
  const liste = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  const titres = () => [...(editorRef.current?.querySelectorAll('h2, h3') ?? [])];

  useEffect(() => {
    let image = 0;
    const reperer = () => {
      image = 0;
      const racine = document.documentElement;
      const enBas = window.scrollY > 0 && window.scrollY + window.innerHeight >= racine.scrollHeight - 2;
      const seuil = enBas ? window.innerHeight : parseFloat(getComputedStyle(racine).scrollPaddingTop) + 40;
      const lus = titres().filter((h) => h.getBoundingClientRect().top < seuil).length;
      setActive(Math.max(lus - 1, 0));
    };
    const surDefilement = () => {
      image ||= requestAnimationFrame(reperer);
    };
    surDefilement();
    window.addEventListener('scroll', surDefilement, { passive: true });
    return () => {
      window.removeEventListener('scroll', surDefilement);
      cancelAnimationFrame(image);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  useEffect(() => {
    const boite = liste.current;
    const ligne = boite?.children[active] as HTMLElement | undefined;
    if (boite && ligne) boite.scrollTo({ top: ligne.offsetTop - (boite.clientHeight - ligne.offsetHeight) / 2, behavior: animationsLancees() ? 'smooth' : 'instant' });
  }, [active]);

  if (items.length === 0) return null;
  return (
    <nav className="staff-sommaire" aria-labelledby={idTitre}>
      <h2 id={idTitre}>Sommaire</h2>
      <ol className="staff-outline" ref={liste}>
        {items.map((o) => (
          <li key={o.index} className={o.level === 3 ? 'is-sub' : ''}>
            <button type="button" aria-current={active === o.index ? 'location' : undefined} onClick={() => titres()[o.index]?.scrollIntoView({ behavior: animationsLancees() ? 'smooth' : 'instant', block: 'start' })}>
              {o.text}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
};
