'use client';

import { createContext, Fragment, useContext, useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { campDe } from '@/lib/camp';
import { searchEntries, snippet, type SearchEntry } from '@/lib/search';
import { search, x } from '../icones/traces';
import { Lien } from '../Lien';
import { viser } from '../recherche/Repere';
import { soigner } from '../recherche/soigner';
import { Trace } from '../Trace';
import { Vague } from '../Vague';

const FREQUENTES = ['Braquage', 'Otage', 'Sanction', 'Ticket', 'Permis', 'Gang'];
const TOUT = 'Tout';

type Recherche = { requete: string; cherchee: string; enRecherche: boolean; entrees: SearchEntry[]; chercher: (valeur: string) => void; champ: RefObject<HTMLInputElement | null> };
type Rubrique = { nom: string; nombre: number; contenu: ReactNode };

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

export const Pages = ({ depart, reglement, mondes }: { depart: ReactNode; reglement: Rubrique; mondes: Rubrique[] }) => {
  const { enRecherche, entrees, cherchee } = useRecherche();
  const [filtre, setFiltre] = useState(TOUT);
  const filtreAffiche = useDeferredValue(filtre);
  const rubriques = [reglement, ...mondes].filter(({ nombre }) => nombre > 0);
  const total = rubriques.reduce((somme, { nombre }) => somme + nombre, 0);
  const visibles = mondes.filter(({ nom, nombre }) => nombre > 0 && (filtreAffiche === TOUT || filtreAffiche === nom));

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
      {!enRecherche && (
        <>
          {depart}
          <section className="catalogue" aria-label="Toutes les pages">
            <Vague ton="couche" className="catalogue__vague" />
            <div className="cadre">
              <div className="filtres" role="group" aria-label="Filtrer par catégorie">
                {[{ nom: TOUT, nombre: total }, ...rubriques].map(({ nom, nombre }) => (
                  <button key={nom} type="button" aria-pressed={filtre === nom} onClick={() => setFiltre(nom)}>
                    {nom} <small>{nombre}</small>
                    <span className="entailles" aria-hidden="true" />
                  </button>
                ))}
              </div>
              {(filtreAffiche === TOUT || filtreAffiche === reglement.nom) && reglement.contenu}
            </div>
          </section>
          {visibles.length > 0 && (
            <div className={`mondes ${visibles.length > 2 ? 'mondes--face' : ''}`.trim()}>
              <Vague ton="couche" className="mondes__vague" />
              {visibles.map(({ nom, contenu }) => (
                <Fragment key={nom}>{contenu}</Fragment>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
};
