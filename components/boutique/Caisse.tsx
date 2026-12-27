'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { articleDe, enCoins, enEuros, JETON_TEBEX } from '@/lib/boutique';
import { changerQuantite, usePanier, viderPanier } from '@/lib/panier';
import { chercherPaquet, commander, payer, type Paquet } from '@/lib/tebex';
import { Bouton } from '../Bouton';
import { minus, plus, x } from '../icones/traces';
import { Trace } from '../Trace';
import { Photo } from './Photo';

const CLE_ID = 'storyv-id-boutique';
const MESSAGES = {
  attente: 'Ton panier est prêt, on t’envoie vers le paiement.',
  merci: 'Merci. Ton achat arrive en jeu dans quelques minutes, reste connecté. Rien reçu\u00a0? Ouvre un ticket avec ton numéro de commande.',
  cadeau: 'Merci. Ton cadeau arrive en jeu dans quelques minutes, dis à la personne de rester connectée. Rien reçu\u00a0? Ouvre un ticket avec ton numéro de commande.',
  erreur: 'Le paiement n’a pas pu s’ouvrir. Rien n’a été débité\u00a0: réessaie dans un instant.',
};

export const Caisse = () => {
  const lignes = usePanier();
  const [message, setMessage] = useState<keyof typeof MESSAGES | null>(null);
  const [identifiant, setIdentifiant] = useState('');
  const [cadeau, setCadeau] = useState(false);
  const [fautif, setFautif] = useState(false);
  const [paquets, setPaquets] = useState<Record<string, Paquet | undefined>>({});
  const occupe = message === 'attente';

  useEffect(() => {
    setIdentifiant(localStorage.getItem(CLE_ID) ?? '');
    const revenir = (event: PageTransitionEvent) => {
      if (event.persisted) location.reload();
    };
    window.addEventListener('pageshow', revenir);
    return () => window.removeEventListener('pageshow', revenir);
  }, []);

  useEffect(() => {
    const parametres = new URLSearchParams(location.search);
    const retour = parametres.has('retour');
    if (!retour && !parametres.has('merci')) return;
    history.replaceState(history.state, '', location.pathname);
    setMessage(retour ? 'attente' : parametres.get('merci') === 'cadeau' ? 'cadeau' : 'merci');
    if (retour) payer().catch(() => setMessage('erreur'));
    else viderPanier();
  }, []);

  useEffect(() => {
    if (!JETON_TEBEX) return;
    Promise.all(lignes.map(async ({ nom }) => [nom, await chercherPaquet(nom)] as const)).then((trouves) => setPaquets(Object.fromEntries(trouves)), () => {});
  }, [lignes]);

  const prixDe = (nom: string) => paquets[nom]?.total_price ?? articleDe(nom)!.euros;
  const total = lignes.reduce((somme, { nom, quantite }) => somme + Math.round(prixDe(nom) * 100) * quantite, 0) / 100;

  const choisir = (offrir: boolean) => {
    setCadeau(offrir);
    setFautif(false);
    setIdentifiant(offrir ? '' : (localStorage.getItem(CLE_ID) ?? ''));
  };

  const envoyer = (event: FormEvent) => {
    event.preventDefault();
    if (!/^\d{1,8}$/.test(identifiant)) return setFautif(true);
    if (!cadeau) localStorage.setItem(CLE_ID, identifiant);
    setMessage('attente');
    commander(lignes, identifiant, cadeau).catch(() => setMessage('erreur'));
  };

  return (
    <>
      <p className="caisse__message" role="status" hidden={!message}>
        {message && MESSAGES[message]}
      </p>
      {lignes.length === 0 ? (
        !message && (
          <div className="caisse__vide">
            <p>Ton panier est vide.</p>
            <Bouton href="/boutique/">Voir les rayons</Bouton>
          </div>
        )
      ) : (
        <div className="caisse">
          <ul className="caisse__lignes">
            {lignes.map(({ nom, quantite }) => {
              const { euros, photos, detail, multiple } = articleDe(nom)!;
              return (
                <li key={nom}>
                  <Photo src={photos[0]} sizes="150px" repli={<b aria-hidden="true">{nom.split(' ')[0]}</b>} />
                  <div className="caisse__nom">
                    <h2>{nom}</h2>
                    {detail && <p>{detail}</p>}
                  </div>
                  {multiple && (
                    <div className="caisse__quantite" role="group" aria-label={`Quantité de ${nom}`}>
                      <button type="button" className="bouton-icone" aria-label="Un de moins" disabled={quantite === 1} onClick={() => changerQuantite(nom, quantite - 1)}>
                        <Trace trace={minus} taille={18} />
                      </button>
                      <output>{quantite}</output>
                      <button type="button" className="bouton-icone" aria-label="Un de plus" disabled={quantite === 10} onClick={() => changerQuantite(nom, quantite + 1)}>
                        <Trace trace={plus} taille={18} />
                      </button>
                    </div>
                  )}
                  <span className="prix">{enCoins(euros * quantite)}</span>
                  <button type="button" className="bouton-icone" aria-label={`Retirer ${nom}`} onClick={() => changerQuantite(nom, 0)}>
                    <Trace trace={x} taille={20} />
                  </button>
                </li>
              );
            })}
          </ul>
          <form className="caisse__recu" onSubmit={envoyer} noValidate>
            <p className="caisse__total">
              <span>Total</span>
              <b>{enCoins(lignes.reduce((somme, { nom, quantite }) => somme + articleDe(nom)!.euros * quantite, 0))}</b>
            </p>
            {JETON_TEBEX && <p className="caisse__note">À payer chez Tebex&nbsp;: {enEuros(total)}</p>}
            <fieldset className="caisse__pour">
              <legend className="etiquette">C’est pour qui&nbsp;?</legend>
              {[false, true].map((offrir) => (
                <label key={String(offrir)}>
                  <input type="radio" name="pour" checked={cadeau === offrir} onChange={() => choisir(offrir)} />
                  <span>{offrir ? 'Un cadeau' : 'Pour moi'}</span>
                </label>
              ))}
            </fieldset>
            <label className="etiquette" htmlFor="id-boutique">
              {cadeau ? 'ID boutique de la personne' : 'Ton ID boutique'}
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
                setFautif(false);
              }}
            />
            <p id="aide-id" className={fautif ? 'champ__erreur' : 'champ__aide'} role={fautif ? 'alert' : undefined}>
              {fautif ? 'Il faut un numéro, 8 chiffres au plus.' : cadeau ? 'Demande-lui son numéro\u00a0: il s’affiche en jeu dans la boutique, touche F1. Vérifie-le bien, tout le panier part à ce numéro.' : 'Le numéro affiché en jeu dans la boutique, touche F1. C’est lui qui reçoit l’achat.'}
            </p>
            <Bouton type="submit" taille="grand" disabled={!JETON_TEBEX || occupe}>
              {JETON_TEBEX ? (cadeau ? 'Offrir avec Tebex' : 'Payer avec Tebex') : 'Paiement bientôt ouvert'}
            </Bouton>
            <p className="caisse__note">Tu te connectes avec ton compte Cfx.re, puis tu paies chez Tebex, qui encaisse et envoie le reçu.</p>
          </form>
        </div>
      )}
    </>
  );
};
