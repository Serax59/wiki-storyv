'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

export const Toc = ({ items }: { items: { id: string; title: string }[] }) => {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -60% 0px' },
    );
    items.forEach((item) => {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className="side-card toc" aria-label="Sommaire">
      <p className="side-card__title">Sommaire</p>
      <ol>
        {items.map((item, i) => (
          <li key={item.id}>
            <a href={`#${item.id}`} className={active === item.id ? 'is-active' : ''} aria-current={active === item.id ? 'location' : undefined}>
              {active === item.id && <motion.span layoutId="toc-bar" className="toc__bar" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
              {i + 1}. {item.title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
};

export const SideSearch = ({ wikiHref }: { wikiHref: string }) => (
  <form className="side-search" role="search" action={wikiHref} method="get">
    <label htmlFor="side-search" className="sr-only">
      Rechercher dans le wiki
    </label>
    <input id="side-search" name="q" type="search" placeholder="Rechercher dans le wiki…" />
  </form>
);
