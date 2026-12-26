'use client';

import { useEffect, useState } from 'react';
import { chevronDown } from '../icones/traces';
import { Trace } from '../Trace';

export type Ancre = { id: string; title: string };

const Liens = ({ ancres, active }: { ancres: Ancre[]; active?: string }) => (
  <ol className="sommaire__liste">
    {ancres.map(({ id, title }) => (
      <li key={id}>
        <a href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
          <span className="entailles" aria-hidden="true" />
          <span className="sommaire__titre">{title}</span>
        </a>
      </li>
    ))}
  </ol>
);

export const Sommaire = ({ ancres }: { ancres: Ancre[] }) => {
  const [active, setActive] = useState(ancres[0]?.id);

  useEffect(() => {
    let image = 0;
    const reperer = () => {
      image = 0;
      const seuil = window.innerHeight * 0.3;
      const lues = ancres.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < seuil);
      setActive((lues.at(-1) ?? ancres[0])?.id);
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
  }, [ancres]);

  useEffect(() => {
    const partie = active ? document.getElementById(active) : null;
    partie?.setAttribute('data-lu', '');
    return () => partie?.removeAttribute('data-lu');
  }, [active]);

  return (
    <nav className="sommaire" aria-labelledby="titre-sommaire">
      <h2 id="titre-sommaire">Sommaire</h2>
      <Liens ancres={ancres} active={active} />
    </nav>
  );
};

export const SommaireRepliable = ({ ancres }: { ancres: Ancre[] }) => (
  <nav className="sommaire-mobile" aria-label="Sommaire">
    <details>
      <summary className="contour">
        Sommaire <Trace trace={chevronDown} />
      </summary>
      <Liens ancres={ancres} />
    </details>
  </nav>
);
