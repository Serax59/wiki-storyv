import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { HttpError } from './erreurs.js';
import { tropDeDemandes } from './limites.js';

const DISCORD = 'https://discord.com/api/v10';
const JOUR_S = 86_400;
const SESSION_S = 30 * JOUR_S;
const CONNEXION_S = 600;
const VERIFICATION_MS = 5 * 60_000;
const REESSAI_MS = 30_000;
const TOLERANCE_MS = 30 * 60_000;
const TOLERANCE_BOT_MS = 60_000;
const ECHANGES_PAR_MINUTE = 300;
const ECHANGES_PAR_VISITEUR = 3;
const CONNEXIONS_MAX = 10_000;
const SESSION = '__Host-storyv_staff';
const CONNEXION = '__Host-storyv_oauth';
const GRADES = ['lecteur', 'redacteur', 'editeur', 'admin'];

const FICHIER = process.env.JOURNAL_STAFF && join(dirname(process.env.JOURNAL_STAFF), 'sessions.json');
const lireSessions = () => {
  try {
    return JSON.parse(readFileSync(FICHIER, 'utf8')).filter(([, { fin }]) => fin > Date.now()).map(([cle, session]) => [cle, { ...session, acces: null, controle: null, verifie: 0, prochaine: 0 }]);
  } catch {
    return [];
  }
};
const sessions = new Map(lireSessions());
const garderSessions = () => {
  if (!FICHIER) return;
  try {
    writeFileSync(`${FICHIER}.tmp`, JSON.stringify([...sessions].flatMap(([cle, { acces, user, fin }]) => (acces ? [] : [[cle, { user, fin }]]))), { mode: 0o600 });
    renameSync(`${FICHIER}.tmp`, FICHIER);
  } catch (error) {
    console.error(`Connexions du staff non enregistrées (${error.code})`);
  }
};
const connexions = new Map();
const reseauxStaff = new Set();

const jeton = () => randomBytes(32).toString('base64url');
const empreinte = (valeur) => createHash('sha256').update(valeur).digest('base64url');
const biscuit = (nom, valeur, duree, sameSite) => `${nom}=${valeur}; Path=/; Max-Age=${duree}; HttpOnly; Secure; SameSite=${sameSite}`;
const lireBiscuit = (entetes, nom) =>
  (entetes.cookie ?? '').split(/;\s*/).find((partie) => partie.startsWith(`${nom}=`))?.slice(nom.length + 1) ?? '';

export const liste = (valeur) => (valeur ?? '').split(',').map((element) => element.trim()).filter(Boolean);
export const auMoins = (user, grade) => GRADES.indexOf(user.level) >= GRADES.indexOf(grade);
const gradeDe = (env, { roles = [], proprietaire }) => (proprietaire ? 'admin' : GRADES.findLast((grade) => liste(env[`ROLES_${grade.toUpperCase()}`]).some((role) => roles.includes(role))) ?? null);
const droitsDe = (env, membre) => {
  if (env.BOT_URL) {
    const { level, categories } = membre.wiki ?? {};
    return GRADES.includes(level) && Array.isArray(categories) ? { level, categories } : null;
  }
  const level = gradeDe(env, membre);
  return level && { level, categories: level === 'redacteur' ? liste(env.REDACTEUR_CATEGORIES) : [] };
};

const demander = (url, options = {}) =>
  fetch(url, { ...options, signal: AbortSignal.timeout(10_000) }).catch((error) => {
    console.error(`Discord injoignable (${error.name})`);
    return null;
  });
const lireMembre = async (env, acces) => {
  const headers = { authorization: `Bearer ${acces}` };
  const [fiche, serveurs] = await Promise.all([demander(`${DISCORD}/users/@me/guilds/${env.STAFF_GUILD_ID}/member`, { headers }), demander(`${DISCORD}/users/@me/guilds`, { headers })]);
  const refus = [fiche, serveurs].find((reponse) => !reponse?.ok);
  if (refus !== undefined) return { statut: refus?.status ?? null, membre: null };
  const [membre, liste] = await Promise.all([fiche.json().catch(() => null), serveurs.json().catch(() => null)]);
  if (!membre?.user || !Array.isArray(liste)) return { statut: null, membre: null };
  const serveur = liste.find(({ id }) => id === env.STAFF_GUILD_ID);
  return { statut: 200, membre: { ...membre, proprietaire: serveur?.owner === true } };
};

const demanderBot = async (env, chemin, corps) => {
  const reponse = await fetch(`${env.BOT_URL}/interne/staff/${chemin}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(corps),
    signal: AbortSignal.timeout(15_000),
  }).catch((error) => {
    console.error(`Bot injoignable (${error.name})`);
    return null;
  });
  return { statut: reponse?.status ?? null, donnees: (await reponse?.json().catch(() => null)) ?? null };
};
const lireParBot = async (env, acces) => {
  const reponse = await demander(`${DISCORD}/users/@me`, { headers: { authorization: `Bearer ${acces}` } });
  const { id } = (reponse?.ok && (await reponse.json().catch(() => null))) || {};
  if (!id) return { statut: null, membre: null };
  const { statut, donnees } = await demanderBot(env, 'membre', { id });
  return { statut, membre: statut === 200 ? donnees : null };
};
const exigerBot = async (env, chemin, corps) => {
  if (!env.BOT_URL) throw new HttpError(404, 'Introuvable.');
  const { statut, donnees } = await demanderBot(env, chemin, corps);
  if (statut === 200 && donnees) return donnees;
  throw new HttpError(statut >= 400 && statut < 500 ? statut : 503, (statut < 500 && donnees?.erreur) || 'Le bot ne répond pas. Réessaie dans un instant.');
};
const relireMembre = async (env, { acces, user }) => {
  if (acces) return lireMembre(env, acces);
  const { statut, donnees } = await demanderBot(env, 'membre', { id: user.id });
  return { statut, membre: statut === 200 ? donnees : null };
};

const trouverSession = (entetes) => {
  const id = empreinte(lireBiscuit(entetes, SESSION));
  const session = sessions.get(id);
  if (session && session.fin > Date.now()) return { id, session };
  sessions.delete(id);
  return null;
};

export const lireEtat = (entetes) => {
  const user = trouverSession(entetes)?.session.user;
  return { connecte: user !== undefined, admin: user?.level === 'admin' };
};

const profil = ({ nick, titre, user: { id, username, global_name: affiche, avatar } }) => ({
  id,
  name: nick || affiche || username,
  avatar: /^\w+$/.test(avatar ?? '') ? `https://cdn.discordapp.com/avatars/${id}/${avatar}.png?size=64` : null,
  titre: titre ?? null,
});

const verifierGrade = async (env, id, session) => {
  session.prochaine = session.acces ? Date.now() + REESSAI_MS : 0;
  const { statut, membre } = await relireMembre(env, session);
  const droits = membre && droitsDe(env, membre);
  if (droits) Object.assign(session, { verifie: Date.now(), prochaine: session.acces ? Date.now() + VERIFICATION_MS : 0, user: { ...profil(membre), ...droits } });
  else if (membre || [401, 403, 404].includes(statut)) {
    sessions.delete(id);
    garderSessions();
  }
  session.controle = null;
};

export const lireSession = async (env, entetes) => {
  const trouvee = trouverSession(entetes);
  if (!trouvee) throw new HttpError(401, 'Connecte-toi avec Discord.');
  const { id, session } = trouvee;
  if (session.prochaine < Date.now()) session.controle = verifierGrade(env, id, session);
  await session.controle;
  if (!sessions.has(id)) throw new HttpError(401, 'Ton accès staff a été retiré.');
  if (Date.now() - session.verifie > (session.acces ? TOLERANCE_MS : TOLERANCE_BOT_MS)) throw new HttpError(503, 'Discord ne répond pas : impossible de vérifier ton grade. Réessaie dans un instant.');
  return session.user;
};

export const prolonger = (entetes) => {
  const session = trouverSession(entetes)?.session;
  if (!session || session.fin - Date.now() > (SESSION_S - JOUR_S) * 1000) return [];
  session.fin = Date.now() + SESSION_S * 1000;
  garderSessions();
  return [biscuit(SESSION, lireBiscuit(entetes, SESSION), SESSION_S, 'Strict')];
};

export const fermerSession = (entetes) => {
  const trouvee = trouverSession(entetes);
  if (trouvee) {
    sessions.delete(trouvee.id);
    garderSessions();
  }
  return { user: trouvee?.session.user ?? null, cookies: [biscuit(SESSION, '', 0, 'Strict')] };
};

const ouvrirSession = (membre, droits, acces) => {
  const user = { ...profil(membre), ...droits };
  const maintenant = Date.now();
  for (const [cle, { fin }] of sessions) if (fin < maintenant) sessions.delete(cle);
  const nouvelle = jeton();
  sessions.set(empreinte(nouvelle), { acces, user, controle: null, verifie: maintenant, prochaine: acces ? maintenant + VERIFICATION_MS : 0, fin: maintenant + SESSION_S * 1000 });
  garderSessions();
  return { user, cookies: [biscuit(SESSION, nouvelle, SESSION_S, 'Strict')] };
};

export const envoyerCode = async (env, { pseudo }, ip) => {
  const { demande } = await exigerBot(env, 'code', { pseudo, ip });
  return { demande };
};

export const ouvrirPanel = async (env, entetes) => {
  const user = await lireSession(env, entetes).catch(() => null);
  return exigerBot(env, 'panel', { id: user?.id });
};

export const verifierCode = async (env, { demande, code }) => {
  const membre = await exigerBot(env, 'connexion', { demande, code });
  const droits = droitsDe(env, membre);
  if (!droits) throw new HttpError(403, 'Ton compte n’a pas le rôle staff : l’Espace staff t’est fermé.');
  return ouvrirSession(membre, droits, null);
};

export const parCode = (env) => !env.DISCORD_CLIENT_ID || (!env.DISCORD_CLIENT_SECRET && !env.BOT_URL);
export const retourDirect = (env) => !env.DISCORD_CLIENT_SECRET;

export const demarrerConnexion = (env) => {
  const maintenant = Date.now();
  for (const [cle, { fin }] of connexions) {
    if (fin > maintenant && connexions.size < CONNEXIONS_MAX) break;
    connexions.delete(cle);
  }
  const etat = jeton();
  const preuve = jeton();
  connexions.set(etat, { preuve, fin: maintenant + CONNEXION_S * 1000 });
  const parametres = new URLSearchParams({
    client_id: env.DISCORD_CLIENT_ID,
    redirect_uri: `${env.API_URL}/callback`,
    response_type: retourDirect(env) ? 'token' : 'code',
    scope: env.BOT_URL ? 'identify' : 'identify guilds guilds.members.read',
    state: etat,
    ...(retourDirect(env) ? {} : { code_challenge: createHash('sha256').update(preuve).digest('base64url'), code_challenge_method: 'S256' }),
    prompt: 'none',
  });
  return { adresse: `https://discord.com/oauth2/authorize?${parametres}`, cookies: [biscuit(CONNEXION, etat, CONNEXION_S, 'Lax')] };
};

const echangerCode = async (env, code, preuve) => {
  const echange = await demander(`${DISCORD}/oauth2/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: env.DISCORD_CLIENT_ID,
      client_secret: env.DISCORD_CLIENT_SECRET,
      grant_type: 'authorization_code',
      code,
      redirect_uri: `${env.API_URL}/callback`,
      code_verifier: preuve,
    }),
  });
  return echange?.ok ? (await echange.json().catch(() => null))?.access_token : null;
};

const verifierJeton = async (env, acces) => {
  const reponse = await demander(`${DISCORD}/oauth2/@me`, { headers: { authorization: `Bearer ${acces}` } });
  const infos = reponse?.ok ? await reponse.json().catch(() => null) : null;
  return infos?.application?.id === env.DISCORD_CLIENT_ID && infos.scopes?.includes('identify') ? acces : null;
};

export const terminerConnexion = async (env, { entetes, etat, code, jeton: recu, ip }) => {
  const effacer = biscuit(CONNEXION, '', 0, 'Lax');
  const echec = (erreur) => ({ erreur, cookies: [effacer] });
  const connexion = etat === lireBiscuit(entetes, CONNEXION) && connexions.get(etat);
  if (!connexion) return echec('expire');
  connexions.delete(etat);
  if (connexion.fin < Date.now()) return echec('expire');
  if (retourDirect(env) ? typeof recu !== 'string' || !/^[\w.-]{10,900}$/.test(recu) : !code) return echec('annule');
  if (tropDeDemandes(`echange ${ip}`, ECHANGES_PAR_VISITEUR) || (!reseauxStaff.has(ip) && tropDeDemandes('discord', ECHANGES_PAR_MINUTE))) return echec('attente');
  const acces = await (retourDirect(env) ? verifierJeton(env, recu) : echangerCode(env, code, connexion.preuve));
  if (!acces) return echec('discord');
  const { statut, membre } = await (env.BOT_URL ? lireParBot : lireMembre)(env, acces);
  if (!membre) return echec([403, 404].includes(statut) ? 'pas-membre' : 'discord');
  const droits = droitsDe(env, membre);
  if (!droits) return echec('pas-staff');
  reseauxStaff.add(ip);
  const { user, cookies } = ouvrirSession(membre, droits, env.BOT_URL ? null : acces);
  return { user, cookies: [effacer, ...cookies] };
};
