'use client';

import { useId, useState, type FormEvent } from 'react';
import { staffApi, StaffApiError } from '@/lib/staff/api';
import { Bouton } from './Bouton';

export const FormulaireCode = ({ onConnecte }: { onConnecte: () => void }) => {
  const [demande, setDemande] = useState<string | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [attente, setAttente] = useState(false);
  const id = useId();

  const envoyer = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (attente) return;
    const saisie = String(new FormData(event.currentTarget).get('saisie')).trim();
    setAttente(true);
    setErreur(null);
    try {
      if (demande) {
        await staffApi.connexion(demande, saisie);
        onConnecte();
        return;
      }
      setDemande((await staffApi.code(saisie)).demande);
    } catch (e) {
      setErreur((e as Error).message);
      if (e instanceof StaffApiError && e.status === 410) setDemande(null);
    }
    setAttente(false);
  };

  return (
    <form key={demande} className="code-acces" onSubmit={envoyer}>
      <label className="etiquette" htmlFor={id}>
        {demande ? 'Code à 8 chiffres reçu en message privé' : 'Ton nom d’utilisateur Discord'}
      </label>
      <input
        id={id}
        name="saisie"
        className="champ"
        required
        autoFocus={demande !== null}
        autoCapitalize="none"
        spellCheck={false}
        maxLength={40}
        autoComplete={demande ? 'one-time-code' : 'username'}
        inputMode={demande ? 'numeric' : undefined}
        aria-invalid={erreur !== null}
      />
      {erreur && (
        <p className="champ__erreur" role="alert">
          {erreur}
        </p>
      )}
      <Bouton type="submit" taille="grand" variante={demande ? 'principal' : 'secondaire'} icone="discord" aria-disabled={attente}>
        {attente ? 'Un instant…' : demande ? 'Se connecter' : 'Recevoir mon code'}
      </Bouton>
      {demande && (
        <button type="button" className="lien-texte" onClick={() => setDemande(null)}>
          Demander un autre code
        </button>
      )}
    </form>
  );
};
