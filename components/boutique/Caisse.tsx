'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { articleDe, enCoins, enEuros, JETON_TEBEX } from '@/lib/boutique';
import { changerQuantite, contenuPanier, usePanier, viderPanier } from '@/lib/panier';
import { relireReglages, useReglages } from '@/lib/reglages';
import { chercherPaquet, commander, payer, type Paquet } from '@/lib/tebex';
import { Bouton } from '../Bouton';
import { minus, plus, x } from '../icones/traces';
import { Trace } from '../Trace';
import { Photo } from './Photo';
import { Portes } from './Portes';

const MESSAGES = {
  change: 'La boutique a changé pendant ta connexion. Rien n’a été débité\u00a0: vérifie ton panier puis relance le paiement.',
  attente: 'Ton panier est prêt, on t’envoie vers le paiement.',
  merci: 'Merci. L’achat arrive en jeu dans quelques minutes\u00a0: la personne qui le reçoit doit rester connectée. Rien reçu\u00a0? Ouvre un ticket avec ton numéro de commande.',
  erreur: 'Le paiement n’a pas pu s’ouvrir. Rien n’a été débité\u00a0: réessaie dans un instant.',
};

const IDENTIFIANT = 'storyv-id';

export const Caisse = () => {
  const lignes = usePanier();
  const [message, setMessage] = useState<keyof typeof MESSAGES | null>(null);
  const [identifiant, setIdentifiant] = useState('');
  const [fautif, setFautif] = useState(false);
  const [paquets, setPaquets] = useState<Record<string, Paquet | null>>({});
  const [retire, setRetire] = useState('');
  const occupe = message === 'attente';
  const { lus, ouverte, articles } = useReglages();
  const retires = lignes.filter(({ nom }) => (articles[nom]?.etat ?? 'normal') !== 'normal' || paquets[nom] === null).map(({ nom }) => nom);
  const bloque = !lus || !ouverte || retires.length > 0;

  useEffect(() => {
    const revenir = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener('pageshow', revenir);
    return () => window.removeEventListener('pageshow', revenir);
  }, []);

  useEffect(() => {
    setIdentifiant(sessionStorage.getItem(IDENTIFIANT) ?? '');
    const parametres = new URLSearchParams(location.search);
    const retour = parametres.has('retour');
    if (!retour && !parametres.has('merci')) return;
    history.replaceState(history.state, '', location.pathname);
    setMessage(retour ? 'attente' : 'merci');
    if (!retour) return viderPanier();
    relireReglages()
      .then((frais) => {
        if (frais.ouverte && contenuPanier().every(({ nom }) => (frais.articles[nom]?.etat ?? 'normal') === 'normal')) return payer();
        setMessage('change');
      })
      .catch(() => setMessage('erreur'));
  }, []);

  useEffect(() => {
    if (!JETON_TEBEX) return;
    Promise.all(lignes.map(async ({ nom }) => [nom, (await chercherPaquet(nom)) ?? null] as const)).then((trouves) => setPaquets(Object.fromEntries(trouves)), () => {});
  }, [lignes]);

  const prixDe = (nom: string) => paquets[nom]?.total_price ?? articleDe(nom)!.euros;
  const total = lignes.reduce((somme, { nom, quantite }) => somme + Math.round(prixDe(nom) * 100) * quantite, 0) / 100;

  const retirer = (nom: string, rang: number) => {
    flushSync(() => {
      changerQuantite(nom, 0);
      setRetire(nom);
      if (lignes.length === 1) setMessage(null);
    });
    const restants = document.querySelectorAll<HTMLElement>('[data-retirer]');
    (restants[Math.min(rang, restants.length - 1)] ?? document.querySelector<HTMLElement>('.porte'))?.focus();
  };

  const envoyer = (event: FormEvent) => {
    event.preventDefault();
    if (bloque) return;
    if (!/^\d{1,8}$/.test(identifiant)) return setFautif(true);
    setMessage('attente');
    commander(lignes, identifiant).catch(() => setMessage('erreur'));
  };

  return (
    <>
      <p className={message ? 'caisse__message' : 'sr-only'} role="status">
        {message ? MESSAGES[message] : retire && `Retiré du panier\u00a0: ${retire}.`}
      </p>
      {lignes.length === 0 ? (
        !message && (
          <>
            <p className="caisse__vide">Ton panier est vide.</p>
            <Portes titre="Choisis une catégorie" />
          </>
        )
      ) : (
        <div className="caisse">
          <ul className="caisse__lignes" inert={occupe}>
            {lignes.map(({ nom, quantite }, rang) => {
              const { photos, detail, multiple } = articleDe(nom)!;
              return (
                <li key={nom}>
                  <Photo src={photos[0]} sizes="150px" repli={<b aria-hidden="true">{nom.split(' ')[0]}</b>} />
                  <div className="caisse__nom">
                    <h2>{nom}</h2>
                    {detail && <p>{detail}</p>}
                  </div>
                  {multiple && (
                    <div className="caisse__quantite" role="group" aria-label={`Quantité de ${nom}`}>
                      <button type="button" className="bouton-icone" aria-label="Un de moins" aria-disabled={quantite === 1} onClick={() => quantite > 1 && changerQuantite(nom, quantite - 1)}>
                        <Trace trace={minus} taille={18} />
                      </button>
                      <output>{quantite}</output>
                      <button type="button" className="bouton-icone" aria-label="Un de plus" aria-disabled={quantite === 10} onClick={() => quantite < 10 && changerQuantite(nom, quantite + 1)}>
                        <Trace trace={plus} taille={18} />
                      </button>
                    </div>
                  )}
                  <span className="prix">{enCoins(prixDe(nom) * quantite)}</span>
                  <button type="button" className="bouton-icone" aria-label={`Retirer ${nom}`} data-retirer onClick={() => retirer(nom, rang)}>
                    <Trace trace={x} taille={20} />
                  </button>
                </li>
              );
            })}
          </ul>
          <form className="caisse__recu" onSubmit={envoyer} noValidate>
            <p className="caisse__total">
              <span>Total</span>
              <b>{enCoins(total)}</b>
            </p>
            {JETON_TEBEX && <p className="caisse__note">À payer chez Tebex&nbsp;: {enEuros(total)}</p>}
            <label className="etiquette" htmlFor="id-boutique">
              ID boutique
            </label>
            <input
              id="id-boutique"
              className="champ"
              inputMode="numeric"
              autoComplete="off"
              maxLength={8}
              value={identifiant}
              aria-invalid={fautif}
              aria-describedby="aide-id"
              onChange={(event) => {
                setIdentifiant(event.target.value.trim());
                sessionStorage.setItem(IDENTIFIANT, event.target.value.trim());
                setFautif(false);
              }}
            />
            <p id="aide-id" className={fautif ? 'champ__erreur' : 'champ__aide'} role={fautif ? 'alert' : undefined}>
              {fautif ? 'Il faut un numéro, 8 chiffres au plus.' : 'Le tien, ou celui de la personne à qui tu offres. Il s’affiche en jeu dans la boutique, touche F1. Vérifie-le bien, tout le panier part à ce numéro.'}
            </p>
            <Bouton type="submit" taille="grand" disabled={!JETON_TEBEX || occupe || bloque}>
              {!ouverte ? 'Boutique en pause' : !JETON_TEBEX ? 'Paiement bientôt ouvert' : lus ? 'Payer avec Tebex' : 'Vérification de la boutique…'}
            </Bouton>
            {retires.length > 0 && (
              <p className="champ__erreur" role="alert">
                Retire du panier ce qui n’est plus en vente&nbsp;: {retires.join(', ')}.
              </p>
            )}
            <p className="caisse__note">Tu te connectes avec ton compte Cfx.re, puis tu paies chez Tebex, qui encaisse et envoie le reçu.</p>
          </form>
        </div>
      )}
    </>
  );
};
