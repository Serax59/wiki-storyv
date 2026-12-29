'use client';

import { createContext, useContext, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { campDe } from '@/lib/camp';
import { searchEntries, snippet, type SearchEntry } from '@/lib/search';
import { search, x } from '../icones/traces';
import { Lien } from '../Lien';
import { viser } from '../recherche/Repere';
import { soigner } from '../recherche/soigner';
import { Trace } from '../Trace';

const FREQUENTES = ['Braquage', 'Otage', 'Sanction', 'Ticket', 'Permis', 'Gang'];

type Recherche = { requete: string; cherchee: string; enRecherche: boolean; entrees: SearchEntry[]; chercher: (valeur: string) => void; champ: RefObject<HTMLInputElement | null> };

const Contexte = createContext<Recherche | null>(null);

const useRecherche = () => useContext(Contexte)!;

const adresseAvec = (requete: string) => {
  const adresse = new URL(window.location.href);
  if (requete.trim()) adresse.searchParams.set('q', requete.trim());
  else adresse.searchParams.delete('q');
  return adresse;
};

export const Explorer = ({ entrees, children }: { entrees: SearchEntry[]; children: ReactNode }) => {
  const [requete, setRequete] = useState('');
  const champ = useRef<HTMLInputElement>(null);
  const cherchee = useDeferredValue(requete.trim());
  const enRecherche = cherchee.length > 1;

  useEffect(() => {
    const demandee = new URLSearchParams(window.location.search).get('q');
    if (demandee) setRequete(demandee);
    if (window.location.hash === '#recherche') champ.current?.focus();
    const surTouche = (event: KeyboardEvent) => {
      if (event.key !== '/' || (event.target as Element).closest('input, textarea, [contenteditable]')) return;
      event.preventDefault();
      champ.current?.focus();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, []);

  useEffect(() => {
    if (enRecherche) champ.current?.form?.scrollIntoView();
  }, [enRecherche]);

  const chercher = (valeur: string) => {
    setRequete(valeur);
    window.history.replaceState(window.history.state, '', adresseAvec(valeur));
  };

  return <Contexte value={{ requete, cherchee, enRecherche, entrees, chercher, champ }}>{children}</Contexte>;
};

export const ChampRecherche = () => {
  const { requete, chercher, champ } = useRecherche();
  return (
    <>
      <form className="explorer" id="recherche" role="search" onSubmit={(event) => event.preventDefault()}>
        <label htmlFor="champ-recherche" className="sr-only">
          Rechercher dans le wiki
        </label>
        <Trace trace={search} taille={24} />
        <input
          ref={champ}
          id="champ-recherche"
          className="champ"
          type="search"
          name="q"
          placeholder="Une règle, un mot…"
          autoComplete="off"
          enterKeyHint="search"
          value={requete}
          onChange={(event) => chercher(event.target.value)}
        />
        {requete && (
          <button type="button" className="bouton-icone" aria-label="Effacer la recherche" onClick={() => { chercher(''); champ.current?.focus(); }}>
            <Trace trace={x} />
          </button>
        )}
      </form>
      <div className="frequentes">
        <span>Souvent cherché</span>
        {FREQUENTES.map((mot) => (
          <button key={mot} type="button" onClick={() => chercher(mot)}>
            {mot}
          </button>
        ))}
      </div>
    </>
  );
};

const Resultats = ({ resultats, requete }: { resultats: SearchEntry[]; requete: string }) =>
  resultats.length > 0 ? (
    <ul className="liste resultats__liste">
      {resultats.map((entree) => {
        const camp = campDe(entree.href);
        return (
          <li key={`${entree.href}${entree.title}`} data-camp={camp}>
            <Lien className="liste__lien" href={entree.href} onClick={() => viser(entree.href, requete)}>
              <span className="entailles" aria-hidden="true" />
              <div className="liste__corps">
                <div>
                  <h2 className="liste__titre">{soigner(entree.title)}</h2>
                  <p className="liste__meta">{entree.category}</p>
                </div>
                <p className="liste__texte">{soigner(snippet(entree.text, requete))}</p>
              </div>
            </Lien>
          </li>
        );
      })}
    </ul>
  ) : (
    <p className="resultats__vide">
      Essaie un autre mot, ou tape <code>/wiki</code> sur le Discord&nbsp;: le bot te propose l’article qui répond.
    </p>
  );

export const Pages = ({ children }: { children: ReactNode }) => {
  const { enRecherche, entrees, cherchee } = useRecherche();
  const resultats = useMemo(() => (enRecherche ? searchEntries(entrees, cherchee) : []), [enRecherche, entrees, cherchee]);
  const bilan = resultats.length ? `${resultats.length} résultat${resultats.length > 1 ? 's' : ''}` : 'Aucun résultat';

  return (
    <>
      <div className={enRecherche ? 'cadre resultats' : undefined}>
        <p className={enRecherche ? 'resultats__bilan' : 'sr-only'} role="status">
          {enRecherche && `${bilan} pour «\u00a0${cherchee}\u00a0»`}
        </p>
        {enRecherche && <Resultats resultats={resultats} requete={cherchee} />}
      </div>
      {!enRecherche && children}
    </>
  );
};
