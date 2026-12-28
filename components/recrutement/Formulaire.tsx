'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { demander, lireOuverts, Refus, type Poste } from '@/lib/postes';
import { SITE } from '@/lib/site';
import { Bouton } from '../Bouton';
import { Lien } from '../Lien';

type Question = { id: string; titre: string; aide: string; long: boolean; max: number };
type Situation = { titre: string; situation: string; choix: string[] };
type Session = { jeton: string; nom: string; questions: Question[]; quiz: Situation[] };
type Bilan = { result: 'sent' | 'refused' | 'error'; text: string };
type Reponses = Record<string, string>;

const CLE = 'storyv-recrutement';
const BILANS = { sent: 'Dossier envoyé', refused: 'Dossier non retenu', error: 'Dossier non envoyé' };

const lire = (): { session?: Session; reponses?: Reponses } => {
  try {
    return JSON.parse(sessionStorage.getItem(CLE) ?? '{}');
  } catch {
    return {};
  }
};
const garder = (memoire: { session?: Session; reponses?: Reponses } | null) => {
  try {
    if (memoire) sessionStorage.setItem(CLE, JSON.stringify(memoire));
    else sessionStorage.removeItem(CLE);
  } catch {}
};
const saisies = (formulaire: HTMLFormElement) => Object.fromEntries([...new FormData(formulaire)].map(([nom, valeur]) => [nom, String(valeur)]));

export const Formulaire = ({ poste }: { poste: Poste }) => {
  const [etat, setEtat] = useState<'chargement' | 'ouvert' | 'ferme' | 'panne'>('chargement');
  const [demande, setDemande] = useState<string | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [reponses, setReponses] = useState<Reponses>({});
  const [bilan, setBilan] = useState<Bilan | null>(null);
  const [erreur, setErreur] = useState<string | null>(null);
  const [attente, setAttente] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const agi = useRef(false);

  const ouvrir = () => {
    setEtat('chargement');
    lireOuverts().then((ouverts) => setEtat(ouverts.includes(poste) ? 'ouvert' : 'ferme'), () => setEtat('panne'));
  };

  useEffect(() => {
    const memoire = lire();
    setSession(memoire.session ?? null);
    setReponses(memoire.reponses ?? {});
    ouvrir();
  }, [poste]);

  const phase = bilan ? 'bilan' : session ? 'dossier' : demande ? 'code' : 'compte';

  useEffect(() => {
    if (!agi.current) return;
    titre.current?.focus({ preventScroll: true });
    titre.current?.scrollIntoView({ block: 'start' });
  }, [phase]);

  const envoyer = (action: (champs: Reponses) => Promise<void>) => async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (attente) return;
    agi.current = true;
    setAttente(true);
    setErreur(null);
    try {
      await action(saisies(event.currentTarget));
    } catch (error) {
      setErreur(error instanceof Refus ? error.message : 'Une erreur est survenue. Réessaie.');
      if (error instanceof Refus && error.statut === 401) oublierSession();
      if (error instanceof Refus && error.statut === 410) setDemande(null);
    } finally {
      setAttente(false);
    }
  };

  const oublierSession = () => {
    const { reponses: gardees = {} } = lire();
    setReponses(gardees);
    setSession(null);
    setDemande(null);
    garder({ reponses: gardees });
  };

  const demanderCode = envoyer(async ({ pseudo }) => {
    setDemande((await demander<{ demande: string }>('/code', { pseudo })).demande);
  });

  const verifierCode = envoyer(async ({ code }) => {
    const nouvelle = await demander<Session>('/connexion', { demande, code });
    setDemande(null);
    setSession(nouvelle);
    garder({ session: nouvelle, reponses });
  });

  const envoyerDossier = envoyer(async (champs) => {
    const quiz = Object.fromEntries(session!.quiz.map(({ titre: nom }) => [nom, champs[nom]]));
    const resultat = await demander<Bilan>('/dossier', { jeton: session!.jeton, poste, reponses: champs, quiz });
    garder(null);
    setBilan(resultat);
  });

  const alerte = erreur && (
    <p className="champ__erreur" role="alert">
      {erreur}
    </p>
  );
  const tete = (texte: ReactNode) => (
    <h2 ref={titre} tabIndex={-1} className="postuler__titre">
      {texte}
    </h2>
  );

  if (bilan)
    return (
      <div className="postuler__bilan">
        {tete(BILANS[bilan.result])}
        <p>{bilan.text}</p>
        <Bouton variante="secondaire" href={bilan.result === 'refused' ? '/wiki/reglement/' : '/wiki/'}>
          {bilan.result === 'refused' ? 'Relire le règlement' : 'Lire le wiki'}
        </Bouton>
      </div>
    );

  if (etat !== 'ouvert')
    return (
      <div className="postuler__bilan" aria-busy={etat === 'chargement'}>
        {tete('Postuler')}
        <p aria-live="polite">
          {etat === 'chargement' ? 'Ouverture du formulaire…' : etat === 'ferme' ? 'Ce poste est fermé pour le moment. L’ouverture sera annoncée sur le Discord.' : 'Le formulaire ne répond pas. Tes réponses déjà écrites sont gardées.'}
        </p>
        {etat === 'panne' && (
          <Bouton variante="secondaire" onClick={ouvrir}>
            Réessayer
          </Bouton>
        )}
        {etat === 'ferme' && (
          <Bouton variante="secondaire" href={SITE.discord} icone="discord">
            Rejoindre le Discord
          </Bouton>
        )}
      </div>
    );

  if (session)
    return (
      <form className="postuler__dossier" onSubmit={envoyerDossier} onInput={(event) => garder({ session, reponses: saisies(event.currentTarget) })}>
        {tete('Ton dossier')}
        <p className="postuler__compte">
          Tu postules avec le compte <strong>{session.nom}</strong>.{' '}
          <button type="button" className="lien-texte" onClick={() => { agi.current = true; setErreur(null); oublierSession(); }}>
            Changer de compte
          </button>
        </p>
        {session.questions.map(({ id, titre: nom, aide, long, max }) => {
          const champ = { id: `champ-${id}`, name: id, className: 'champ', maxLength: max, required: true, defaultValue: reponses[id], 'aria-describedby': aide ? `aide-${id}` : undefined };
          return (
            <div key={id} className="postuler__question">
              <label htmlFor={champ.id}>{nom}</label>
              {aide && <p id={`aide-${id}`}>{aide}</p>}
              {long ? <textarea rows={5} {...champ} /> : <input type="text" autoComplete="off" {...champ} />}
            </div>
          );
        })}
        <h2 className="postuler__titre">Le règlement en situation</h2>
        <p>Une seule bonne réponse par situation. Il en faut au moins 8 sur 10.</p>
        {session.quiz.map(({ titre: nom, situation, choix }) => (
          <fieldset key={nom} className="postuler__situation">
            <legend>{nom}</legend>
            <p>{situation}</p>
            {choix.map((texte) => (
              <label key={texte}>
                <input type="radio" name={nom} value={texte} required defaultChecked={reponses[nom] === texte} />
                <span>{texte}</span>
              </label>
            ))}
          </fieldset>
        ))}
        {alerte}
        <div className="postuler__envoi">
          <Bouton type="submit" taille="grand" aria-disabled={attente}>
            {attente ? 'Envoi…' : 'Envoyer mon dossier'}
          </Bouton>
          <p>
            Ton dossier est lu par l’équipe de recrutement.{' '}
            <Lien className="lien-texte" href="/confidentialite/">
              Ce qu’on garde
            </Lien>
          </p>
        </div>
      </form>
    );

  return demande ? (
    <form key="code" className="postuler__acces" onSubmit={verifierCode}>
      {tete('Entre ton code')}
      <p>Le bot Story&nbsp;V vient de t’écrire en message privé sur Discord.</p>
      <label htmlFor="postuler-code">Code à 8 chiffres</label>
      <input id="postuler-code" name="code" className="champ postuler__code" inputMode="numeric" autoComplete="one-time-code" pattern="\s*(\d\s*){8}" title="8 chiffres" maxLength={16} required />
      {alerte}
      <div className="boutons">
        <Bouton type="submit" taille="grand" aria-disabled={attente}>
          {attente ? 'Vérification…' : 'Ouvrir mon dossier'}
        </Bouton>
        <button type="button" className="lien" onClick={() => { setErreur(null); setDemande(null); }}>
          Changer de pseudo
        </button>
      </div>
    </form>
  ) : (
    <form key="compte" className="postuler__acces" onSubmit={demanderCode}>
      {tete('Postuler')}
      <p>
        Le bot t’envoie un code sur Discord pour vérifier que c’est bien toi. Aucun mot de passe à donner&nbsp;: il faut seulement être sur le{' '}
        <Lien className="lien-texte" href={SITE.discord}>
          Discord Story&nbsp;V
        </Lien>
        .
      </p>
      <label htmlFor="postuler-pseudo">Ton nom d’utilisateur Discord</label>
      <input id="postuler-pseudo" name="pseudo" className="champ" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={40} required aria-describedby="postuler-aide" />
      <p id="postuler-aide" className="champ__aide">
        Celui en minuscules, sous ton pseudo dans ton profil Discord.
      </p>
      {alerte}
      <Bouton type="submit" taille="grand" icone="discord" aria-disabled={attente}>
        {attente ? 'Envoi du code…' : 'Recevoir mon code'}
      </Bouton>
    </form>
  );
};
