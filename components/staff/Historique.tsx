'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { comparer, type Changement, type Morceau, type Texte } from '@/lib/comparer';
import { loginUrl, StaffApiError, staffApi, type VersionDetail, type VersionResume } from '@/lib/staff/api';
import type { Frontmatter } from '@/lib/staff/markdown';
import { Fenetre } from '../Fenetre';
import { arrowLeft, rotateCcw } from '../icones/traces';
import { Trace } from '../Trace';
import { Alerte, Attente, Confirmation, dateHeure } from './commun';

const ACTIONS = { creation: 'Création', modification: 'Modification', restauration: 'Restauration', retrait: 'Retrait' } as const;
const NATURES = { ajout: 'Ajouté', retrait: 'Retiré', modification: 'Modifié' } as const;

type Props = {
  ouverte: boolean;
  path: string;
  sha: string;
  peutRestaurer: boolean;
  nonPublie: boolean;
  onFermer: () => void;
  onRestauree: () => Promise<void>;
};

const enTexte = ({ data, body }: { data: Frontmatter; body: string }): Texte => ({
  title: data.title ?? '',
  card: data.card,
  description: data.description,
  category: data.category,
  essentiel: data.essentiel,
  body,
});

export const Erreur = ({ erreur, onReessayer }: { erreur: StaffApiError; onReessayer: () => void }) => (
  <Alerte urgente>
    {erreur.status === 401 ? 'Ta session a expiré. ' : `${erreur.message} `}
    {erreur.status === 401 && (
      <>
        <a className="lien-texte" href={loginUrl} target="_blank" rel="noreferrer">
          Reconnecte-toi dans un autre onglet
        </a>
        {', puis '}
      </>
    )}
    <button type="button" className="lien-texte" onClick={onReessayer}>
      {erreur.status === 401 ? 'réessaie' : 'Réessayer'}
    </button>
  </Alerte>
);

const Chargement = ({ children }: { children: string }) => (
  <div className="staff-chargement">
    <p role="status">{children}</p>
    <Attente />
  </div>
);

const Colonne = ({ titre, morceaux }: { titre: string; morceaux: Morceau[] }) => (
  <div>
    <b>{titre}</b>
    <p>
      {morceaux.map((morceau, rang) => {
        if (morceau.type === 'retire') return <del key={rang}>{morceau.texte}</del>;
        if (morceau.type === 'ajoute') return <ins key={rang}>{morceau.texte}</ins>;
        return <span key={rang}>{morceau.texte}</span>;
      })}
    </p>
  </div>
);

const Differences = ({ changements }: { changements: Changement[] }) => (
  <ul className="staff-differences">
    {changements.map((changement, rang) => (
      <li key={rang}>
        <h4>
          {changement.section} <small>{NATURES[changement.nature]}</small>
        </h4>
        <div className="staff-differences__colonnes">
          {changement.avant.length > 0 && <Colonne titre="Avant" morceaux={changement.avant} />}
          {changement.apres.length > 0 && <Colonne titre="Après" morceaux={changement.apres} />}
        </div>
      </li>
    ))}
  </ul>
);

export const Historique = ({ ouverte, path, sha, peutRestaurer, nonPublie, onFermer, onRestauree }: Props) => {
  const [versions, setVersions] = useState<VersionResume[]>([]);
  const [page, setPage] = useState(0);
  const [suite, setSuite] = useState(false);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState<StaffApiError | null>(null);
  const [choisie, setChoisie] = useState<VersionResume | null>(null);
  const [detail, setDetail] = useState<VersionDetail | null>(null);
  const [erreurDetail, setErreurDetail] = useState<StaffApiError | null>(null);
  const [question, setQuestion] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [resultat, setResultat] = useState<{ texte: string; erreur: boolean } | null>(null);
  const titreDetail = useRef<HTMLHeadingElement>(null);
  const liste = useRef<HTMLOListElement>(null);
  const derniere = useRef('');
  const demande = useRef(0);

  const charger = useCallback(
    (numero: number) => {
      const rang = (demande.current += 1);
      setChargement(true);
      setErreur(null);
      staffApi
        .historique(path, numero)
        .then((reponse) => {
          if (rang !== demande.current) return;
          setVersions((connues) => (numero === 1 ? reponse.versions : [...connues, ...reponse.versions]));
          setSuite(reponse.suite);
          setPage(numero);
        })
        .catch((e: StaffApiError) => rang === demande.current && setErreur(e))
        .finally(() => rang === demande.current && setChargement(false));
    },
    [path],
  );

  useEffect(() => {
    if (!ouverte) return;
    setVersions([]);
    setPage(0);
    setSuite(false);
    setChoisie(null);
    setResultat(null);
    charger(1);
  }, [ouverte, charger]);

  const ouvrir = (version: VersionResume) => {
    derniere.current = version.commit;
    setChoisie(version);
    setDetail(null);
    setErreurDetail(null);
    setResultat(null);
    staffApi
      .version(path, version.commit)
      .then((lue) => derniere.current === lue.commit && setDetail(lue))
      .catch((e: StaffApiError) => derniere.current === version.commit && setErreurDetail(e));
  };

  useEffect(() => {
    if (choisie) titreDetail.current?.focus();
    else liste.current?.querySelector<HTMLButtonElement>(`[data-commit="${derniere.current}"]`)?.focus();
  }, [choisie]);

  const restaurer = async () => {
    setQuestion(false);
    if (!choisie) return;
    setEnvoi(true);
    setResultat(null);
    try {
      const reponse = await staffApi.restaurer(path, sha, choisie.commit);
      if (reponse.sha === sha) setResultat({ texte: 'La page en ligne est déjà identique à cette version.', erreur: false });
      else await onRestauree();
    } catch (e) {
      const { status, message } = e as StaffApiError;
      setResultat({ texte: status === 401 ? 'Ta session a expiré. Reconnecte-toi dans un autre onglet, puis recommence.' : message, erreur: true });
    } finally {
      setEnvoi(false);
    }
  };

  const changements = detail?.data && detail.precedente ? comparer(enTexte(detail.precedente), enTexte({ data: detail.data, body: detail.body! })) : [];
  const actuelle = choisie?.commit === versions[0]?.commit;

  return (
    <>
      <Fenetre ouverte={ouverte} onFermer={onFermer} titre="Historique de la page" taille="large" className="staff-historique">
        {nonPublie && peutRestaurer && <Alerte>Tu as du texte non publié. Restaurer une version le remplacera.</Alerte>}
        {!choisie && (
          <>
            {versions.length > 0 && (
              <ol className="staff-versions" ref={liste}>
                {versions.map((version) => (
                  <li key={version.commit}>
                    <button type="button" data-commit={version.commit} onClick={() => ouvrir(version)}>
                      <time dateTime={version.date}>{dateHeure(version.date)}</time>
                      <span>{version.auteur ?? 'Auteur inconnu'}</span>
                      <b>{ACTIONS[version.action]}</b>
                      {version.resume && <small>{version.resume}</small>}
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {chargement && <Chargement>Chargement de l’historique…</Chargement>}
            {erreur && <Erreur erreur={erreur} onReessayer={() => charger(page + 1)} />}
            {!chargement && !erreur && page > 0 && versions.length === 0 && !suite && <p>Aucune version pour le moment.</p>}
            {!chargement && !erreur && suite && (
              <button type="button" className="bouton bouton--secondaire" onClick={() => charger(page + 1)}>
                Versions plus anciennes
              </button>
            )}
            {!chargement && !erreur && !suite && versions.length > 0 && <p className="staff-versions__fin">Fin de l’historique</p>}
          </>
        )}
        {choisie && (
          <div className="staff-version">
            <button type="button" className="lien" onClick={() => setChoisie(null)}>
              <Trace trace={arrowLeft} taille={18} />
              Toutes les versions
            </button>
            <h3 ref={titreDetail} tabIndex={-1}>
              {ACTIONS[choisie.action]} du <time dateTime={choisie.date}>{dateHeure(choisie.date)}</time>
            </h3>
            <p className="staff-version__meta">
              Par {choisie.auteur ?? 'un auteur inconnu'}
              {choisie.resume && ` : ${choisie.resume}`}
            </p>
            {!detail && !erreurDetail && <Chargement>Chargement de la version…</Chargement>}
            {erreurDetail && <Erreur erreur={erreurDetail} onReessayer={() => ouvrir(choisie)} />}
            {detail && !detail.data && <p>La page a été retirée avec cette version.</p>}
            {detail?.data && !detail.precedente && <p>Première version de la page : rien à comparer.</p>}
            {detail?.data && detail.precedente && changements.length === 0 && <p>Aucun changement de texte dans cette version.</p>}
            {changements.length > 0 && <Differences changements={changements} />}
            {resultat && (resultat.erreur ? <Alerte urgente>{resultat.texte}</Alerte> : <p role="status">{resultat.texte}</p>)}
            {detail?.data && peutRestaurer && !actuelle && (
              <button type="button" className="bouton bouton--secondaire" disabled={envoi} onClick={() => setQuestion(true)}>
                <Trace trace={rotateCcw} />
                {envoi ? 'Patiente…' : 'Restaurer cette version'}
              </button>
            )}
            {detail?.data && actuelle && <p className="staff-version__meta">C’est la version la plus récente.</p>}
          </div>
        )}
      </Fenetre>
      <Confirmation
        ouverte={question}
        onFermer={() => setQuestion(false)}
        titre={'Restaurer cette version\u00a0?'}
        texte={`La page reprendra le contenu du ${choisie ? dateHeure(choisie.date) : ''}. Une nouvelle version s’ajoute à l’historique.${nonPublie ? ' Ton texte non publié sera perdu.' : ''}`}
        rester="Annuler"
        partir="Restaurer"
        onPartir={() => void restaurer()}
      />
    </>
  );
};
