'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { searchEntries, snippet, type SearchEntry } from '@/lib/search';
import { EASE } from '../motion';

const ICONS: Record<string, string> = { Règlement: 'R', 'Services publics': 'S', Légal: 'L', Illégal: 'I' };
const FREQUENT = ['Braquage', 'Otage', 'Sanction', 'Ticket', 'Permis', 'Gang'];

type Props = { entries: SearchEntry[]; categories: string[]; starters: SearchEntry[] };

const plural = (n: number) => `${n} page${n > 1 ? 's' : ''}`;

export const WikiHub = ({ entries, categories, starters }: Props) => {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('Tout');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setQuery(q);
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(target.tagName)) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = useMemo(() => searchEntries(entries, query), [entries, query]);
  const searching = query.trim().length > 1;
  const visible = filter === 'Tout' ? categories : [filter];

  return (
    <>
      <motion.form
        className="search"
        role="search"
        onSubmit={(e) => e.preventDefault()}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6, ease: EASE }}
      >
        <label htmlFor="wiki-search" className="sr-only">
          Rechercher dans le wiki
        </label>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          id="wiki-search"
          type="search"
          placeholder="Rechercher dans le wiki…"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <kbd aria-hidden="true">/</kbd>
      </motion.form>
      <p className="frequent">
        Recherches fréquentes :{' '}
        {FREQUENT.map((term) => (
          <button key={term} type="button" onClick={() => setQuery(term)}>
            {term}
          </button>
        ))}
      </p>

      <AnimatePresence mode="wait">
        {searching ? (
          <motion.section key="results" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} aria-live="polite">
            <p className="results__count">
              {results.length ? `${results.length} résultat${results.length > 1 ? 's' : ''} pour « ${query} »` : `Aucun résultat pour « ${query} ».`}
            </p>
            {results.length === 0 ? (
              <div className="empty">
                <p>Essaie un autre mot, ou pose ta question sur le Discord avec la commande <code>/wiki</code>.</p>
                <button type="button" className="btn btn--outline btn--sm" onClick={() => setQuery('')}>
                  Effacer la recherche
                </button>
              </div>
            ) : (
              <ul className="list-card">
                {results.map((entry, i) => (
                  <motion.li key={entry.href} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                    <Link href={entry.href} className="list-row">
                      <div>
                        <p className="list-row__title">
                          {entry.title} <span className="tag">{entry.category}</span>
                        </p>
                        <p className="list-row__text">{snippet(entry.text, query)}</p>
                      </div>
                      <span className="list-row__arrow" aria-hidden="true">→</span>
                    </Link>
                  </motion.li>
                ))}
              </ul>
            )}
          </motion.section>
        ) : (
          <motion.div key="browse" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <div className="chips" role="group" aria-label="Filtrer par catégorie">
              {['Tout', ...categories].map((cat) => {
                const count = cat === 'Tout' ? entries.length : entries.filter((e) => e.category === cat).length;
                return (
                  <button key={cat} type="button" className="chips__btn" aria-pressed={filter === cat} onClick={() => setFilter(cat)}>
                    {filter === cat && <motion.span layoutId="chip-pill" className="chips__pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                    <span>
                      {cat} <small>{count}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            {filter === 'Tout' && (
              <motion.div className="starter" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }}>
                <p>
                  <b>Nouveau sur le serveur ?</b> Commence par ces {starters.length} pages.
                </p>
                <div className="starter__grid">
                  {starters.map((entry, i) => (
                    <motion.div key={entry.href} whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 300, damping: 20 }}>
                      <Link href={entry.href} className="starter__card">
                        <span className="serif-accent">0{i + 1}</span>
                        <b>{entry.title}</b>
                        <small>
                          {entry.description.split('.')[0]} · {entry.readMinutes} min
                        </small>
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.div layout>
              {visible.map((cat) => {
                const group = entries.filter((e) => e.category === cat);
                return (
                  <motion.section key={cat} layout className="wgroup" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.1 }} transition={{ duration: 0.6, ease: EASE }}>
                    <h2 className="wgroup__title">
                      <span className="wgroup__icon" aria-hidden="true">{ICONS[cat] ?? cat.charAt(0)}</span>
                      {cat} <small>{plural(group.length)}</small>
                    </h2>
                    <ul className="list-card">
                      {group.map((entry) => (
                        <li key={entry.href}>
                          <Link href={entry.href} className="list-row">
                            <div>
                              <p className="list-row__title">{entry.title}</p>
                              <p className="list-row__meta">
                                {entry.sections} sections · {entry.readMinutes} min de lecture
                              </p>
                              <p className="list-row__text">{entry.description}</p>
                            </div>
                            <span className="list-row__arrow" aria-hidden="true">→</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </motion.section>
                );
              })}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
