'use client';

import { useState } from 'react';
import { StaffApiError, staffApi, type PageRetiree } from '@/lib/staff/api';
import { pageHref } from '@/lib/staff/markdown';
import { chevronDown, rotateCcw } from '../icones/traces';
import { Trace } from '../Trace';
import { Alerte, Attente, Confirmation, dateHeure } from './commun';
import { Erreur } from './Historique';

export const Retirees = ({ onRestauree }: { onRestauree: () => void }) => {
  const [pages, setPages] = useState<PageRetiree[] | null>(null);
  const [erreur, setErreur] = useState<StaffApiError | null>(null);
  const [choisie, setChoisie] = useState<PageRetiree | null>(null);
  const [envoi, setEnvoi] = useState<string | null>(null);
  const [resultat, setResultat] = useState<{ texte: string; erreur: boolean } | null>(null);

  const charger = () => {
    setErreur(null);
    setPages(null);
    staffApi.retirees().then(setPages).catch(setErreur);
  };

  const restaurer = async ({ path, commit }: PageRetiree) => {
    setChoisie(null);
    setEnvoi(path);
    setResultat(null);
    try {
      await staffApi.restaurer(path, null, commit);
      setPages((connues) => connues && connues.filter((page) => page.path !== path));
      setResultat({ texte: `${pageHref(path)} est restaurée. Le site sera à jour dans 1 à 2 minutes.`, erreur: false });
      onRestauree();
    } catch (e) {
      const { status, message } = e as StaffApiError;
      setResultat({ texte: status === 401 ? 'Ta session a expiré. Reconnecte-toi dans un autre onglet, puis recommence.' : message, erreur: true });
    } finally {
      setEnvoi(null);
    }
  };

  return (
    <>
      <details
        className="staff-fermees staff-retirees"
        onToggle={(e) => {
          if (e.currentTarget.open) charger();
        }}
      >
        <summary>
          Pages retirées {pages && <small>{pages.length}</small>}
          <Trace trace={chevronDown} />
        </summary>
        {!pages && !erreur && (
          <div className="staff-chargement">
            <p role="status">Chargement des pages retirées…</p>
            <Attente />
          </div>
        )}
        {erreur && <Erreur erreur={erreur} onReessayer={charger} />}
        {pages?.length === 0 && <p className="staff-retirees__vide">Aucune page retirée.</p>}
        {resultat && (resultat.erreur ? <Alerte urgente>{resultat.texte}</Alerte> : <p role="status">{resultat.texte}</p>)}
        {pages && pages.length > 0 && (
          <ul>
            {pages.map((page) => (
              <li key={page.path}>
                <span>
                  <b>{pageHref(page.path)}</b>
                  <small>
                    Retirée le <time dateTime={page.date}>{dateHeure(page.date)}</time>
                    {page.auteur && ` par ${page.auteur}`}
                  </small>
                </span>
                <button type="button" className="lien" disabled={envoi !== null} aria-label={`Restaurer ${pageHref(page.path)}`} onClick={() => setChoisie(page)}>
                  <Trace trace={rotateCcw} taille={18} />
                  {envoi === page.path ? 'Patiente…' : 'Restaurer'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </details>
      <Confirmation
        ouverte={choisie !== null}
        onFermer={() => setChoisie(null)}
        titre={'Restaurer cette page\u00a0?'}
        texte={`${choisie ? pageHref(choisie.path) : ''} reviendra sur le wiki dans 1 à 2 minutes.`}
        rester="Annuler"
        partir="Restaurer"
        onPartir={() => choisie && void restaurer(choisie)}
      />
    </>
  );
};
