'use client';

import { Fragment, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { campDe, type Camp } from '@/lib/camp';
import { snippet, type SearchEntry } from '@/lib/search';
import { withBase } from '@/lib/site';
import type { Objet } from '@/lib/visuels';
import { search } from '../icones/traces';
import { Fenetre } from '../Fenetre';
import { Lien } from '../Lien';
import { Trace } from '../Trace';
import { chargerIndex, grouper, type PageConnue } from './indexer';
import { ImageObjet, Scene } from './Scene';
import { viser } from './Repere';
import { soigner } from './soigner';

export type PropsRecherche = { ouverte: boolean; onFermer: () => void; pages: PageConnue[] };

type Choix = { cle: string; objet: Objet; camp: Camp; href?: string; mot?: string };

const MOTS: { mot: string; objet: Objet; camp: Camp }[] = [
  { mot: 'Braquage', objet: 'piedbiche', camp: 'illegal' },
  { mot: 'Otage', objet: 'menottes', camp: 'illegal' },
  { mot: 'Permis', objet: 'carte', camp: 'vert' },
  { mot: 'Avocat', objet: 'maillet', camp: 'services' },
  { mot: 'Ticket', objet: 'radio', camp: 'vert' },
  { mot: 'Ban', objet: 'cadenas', camp: 'vert' },
];

const RACCOURCIS: { href: string; titre: string; objet: Objet }[] = [
  { href: '/wiki/reglement/', titre: 'Le règlement', objet: 'livre' },
  { href: '/guides/installer-fivem/', titre: 'Installer FiveM', objet: 'fivem' },
  { href: '/faq/', titre: 'Questions fréquentes', objet: 'telephone' },
  { href: '/quiz/', titre: 'Le quiz du règlement', objet: 'des' },
];

const SANS_CHOIX = -1;
const LISTE = 'trouvailles';
const idDe = (rang: number) => `trouvaille-${rang}`;

const simplifier = (texte: string) => texte.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

const surligner = (texte: string, requete: string): ReactNode => {
  const cherches = (simplifier(requete).match(/[a-z0-9]{3,}/g) ?? []).map((mot) => (mot.length > 3 ? mot.replace(/[sx]$/, '') : mot));
  return soigner(texte)
    .split(/([\p{L}\p{M}\p{N}]+)/u)
    .map((morceau, i) => (i % 2 && cherches.some((mot) => simplifier(morceau).startsWith(mot)) ? <mark key={i}>{morceau}</mark> : morceau));
};

const surLaPage = (href: string) => href.includes('#') && withBase(href.split('#')[0]!) === window.location.pathname;

export const FenetreRecherche = ({ ouverte, onFermer, pages }: PropsRecherche) => {
  const champ = useRef<HTMLInputElement>(null);
  const [entrees, setEntrees] = useState<SearchEntry[] | null>(null);
  const [enPanne, setEnPanne] = useState(false);
  const [requete, setRequete] = useState('');
  const [vise, setVise] = useState(SANS_CHOIX);
  const cherchee = useDeferredValue(requete.trim());
  const enRecherche = cherchee.length > 1;

  const charger = useCallback(() => {
    setEnPanne(false);
    chargerIndex().then(setEntrees, () => setEnPanne(true));
  }, []);

  useEffect(() => {
    if (!ouverte) return;
    charger();
    champ.current?.focus();
    champ.current?.select();
  }, [ouverte, charger]);

  const groupes = useMemo(() => (entrees && enRecherche ? grouper(entrees, cherchee, pages) : []), [entrees, enRecherche, cherchee, pages]);

  const enAttente = enRecherche && !entrees;
  const vide = enRecherche && !enAttente && groupes.length === 0;
  const suggere = !enRecherche || vide;

  const choix: Choix[] = suggere
    ? [
        ...MOTS.map(({ mot, objet, camp }) => ({ cle: mot, mot, objet, camp })),
        ...RACCOURCIS.map(({ href, objet }) => ({ cle: href, href, objet, camp: campDe(href) })),
      ]
    : groupes.flatMap(({ href, objet, camp, passages }) => [{ cle: href, href, objet, camp }, ...passages.map((passage) => ({ cle: passage.href, href: passage.href, objet, camp }))]);

  useEffect(() => setVise(groupes.length ? 0 : SANS_CHOIX), [groupes]);

  const actif = choix[vise];
  const nombre = groupes.reduce((total, { passages }) => total + 1 + passages.length, 0);

  const chercher = (mot: string) => {
    setRequete(mot);
    champ.current?.focus();
  };

  const surTouche = (event: KeyboardEvent) => {
    if (event.key === 'Enter' && actif) {
      event.preventDefault();
      document.getElementById(idDe(vise))?.click();
    }
    const pas = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!pas || !choix.length) return;
    event.preventDefault();
    const suivant = vise === SANS_CHOIX && pas < 0 ? choix.length - 1 : (vise + pas + choix.length) % choix.length;
    setVise(suivant);
    document.getElementById(idDe(suivant))?.scrollIntoView({ block: 'nearest' });
  };

  const optionDe = (cle: string, className: string, contenu: ReactNode) => {
    const rang = choix.findIndex((candidat) => candidat.cle === cle);
    const { href, mot } = choix[rang]!;
    const commun = {
      id: idDe(rang),
      role: 'option',
      tabIndex: -1,
      'aria-selected': rang === vise,
      className: `trouvaille ${className}`,
      onPointerMove: () => setVise(rang),
    };
    const interieur = (
      <>
        <span className="entailles" aria-hidden="true" />
        {contenu}
      </>
    );
    if (!href) return <button type="button" {...commun} onClick={() => chercher(mot!)}>{interieur}</button>;
    const partir = () => {
      if (!suggere) viser(href, cherchee);
      onFermer();
    };
    if (surLaPage(href)) return <a href={withBase(href)} {...commun} onClick={partir}>{interieur}</a>;
    return <Lien href={href} {...commun} onClick={partir}>{interieur}</Lien>;
  };

  const bilan = () => {
    if (enPanne) return 'La recherche ne s’est pas chargée.';
    if (enAttente) return 'Chargement du wiki';
    if (vide) return `Aucun résultat pour «\u00a0${cherchee}\u00a0»`;
    return enRecherche ? `${nombre} résultat${nombre > 1 ? 's' : ''}` : '';
  };

  return (
    <Fenetre ouverte={ouverte} onFermer={onFermer} titre="Rechercher sur le site" titreCache taille="large" className="recherche">
      <div className="recherche__colonne">
        <form role="search" className="recherche__saisie" onSubmit={(event) => event.preventDefault()}>
          <Trace trace={search} taille={26} />
          <input
            ref={champ}
            type="text"
            inputMode="search"
            role="combobox"
            aria-label="Rechercher une règle, un guide, une question"
            aria-expanded={!enAttente && !enPanne}
            aria-controls={LISTE}
            aria-autocomplete="list"
            aria-activedescendant={actif ? idDe(vise) : undefined}
            placeholder="Une règle, un mot…"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            enterKeyHint="go"
            value={requete}
            onChange={(event) => setRequete(event.target.value)}
            onKeyDown={surTouche}
          />
        </form>
        <p className="sr-only" role="status">
          {bilan()}
        </p>

        <div className="recherche__liste">
          {enPanne && (
            <div className="recherche__avis">
              <p className="recherche__constat">La recherche ne s’est pas chargée.</p>
              <p>Vérifie ta connexion, puis réessaie. Le wiki reste accessible par le menu.</p>
              <button type="button" className="bouton bouton--secondaire bouton--compact" onClick={() => { charger(); champ.current?.focus(); }}>
                Réessayer
              </button>
            </div>
          )}
          {enAttente && !enPanne && (
            <div className="recherche__attente" aria-hidden="true">
              {[62, 88, 74, 48, 82].map((largeur) => (
                <i key={largeur} style={{ width: `${largeur}%` }} />
              ))}
            </div>
          )}
          {vide && !enPanne && (
            <div className="recherche__avis">
              <p className="recherche__constat">Rien pour «&nbsp;{cherchee}&nbsp;».</p>
              <p>
                Essaie un autre mot, ou tape <code>/wiki</code> sur le Discord&nbsp;: le bot te propose l’article qui répond.
              </p>
            </div>
          )}
          {!enPanne && !enAttente && (
            <div id={LISTE} role="listbox" aria-label={suggere ? 'Suggestions' : 'Résultats'}>
              {suggere ? (
                <>
                  <div role="group" aria-labelledby="souvent-cherche" className="recherche__mots">
                    <span id="souvent-cherche" className="recherche__legende">Souvent cherché</span>
                    {MOTS.map(({ mot }) => <Fragment key={mot}>{optionDe(mot, 'trouvaille--mot', mot)}</Fragment>)}
                  </div>
                  <div role="group" aria-labelledby="acces-direct" className="recherche__raccourcis">
                    <span id="acces-direct" className="recherche__legende">Accès direct</span>
                    {RACCOURCIS.map(({ href, titre }) => <Fragment key={href}>{optionDe(href, 'trouvaille--raccourci', titre)}</Fragment>)}
                  </div>
                </>
              ) : (
                groupes.map(({ href, titre, rubrique, objet, camp, passages }) => (
                  <div key={href} role="group" aria-label={soigner(titre)} className="recherche__groupe" data-camp={camp}>
                    {optionDe(
                      href,
                      'trouvaille--page',
                      <>
                        <span className="trouvaille__objet"><ImageObjet objet={objet} camp={camp} sizes="48px" /></span>
                        <span className="trouvaille__titre">{surligner(titre, cherchee)}</span>
                        <span className="trouvaille__rubrique">{rubrique}</span>
                      </>,
                    )}
                    {passages.map((passage) => (
                      <Fragment key={passage.href}>
                        {optionDe(
                          passage.href,
                          'trouvaille--passage',
                          <>
                            <span className="trouvaille__titre">{surligner(passage.title, cherchee)}</span>
                            <span className="trouvaille__extrait">{surligner(snippet(passage.text, cherchee), cherchee)}</span>
                          </>,
                        )}
                      </Fragment>
                    ))}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
        <p className="recherche__touches" aria-hidden="true">
          <kbd>↑</kbd> <kbd>↓</kbd> pour choisir, <kbd>Entrée</kbd> pour ouvrir
        </p>
      </div>
      <Scene className="recherche__scene" objet={actif?.objet ?? 'cles'} camp={actif?.camp ?? 'vert'} sizes="300px" />
    </Fenetre>
  );
};
