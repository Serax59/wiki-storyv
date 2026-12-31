import { randomUUID } from 'node:crypto';
import { HttpError } from './erreurs.js';
import { ajouterImage, enregistrerPage, listerPages, listerRetirees, listerVersions, ouvrirPage, ouvrirVersion, retirerPage, sourceDeVersion } from './github.js';
import { noter } from './journal.js';
import { tropDeDemandes } from './limites.js';
import { ecrirePage, lirePage, verifierChemin } from './page.js';
import { auMoins, demarrerConnexion, envoyerCode, lireEtat, fermerSession, lireSession, ouvrirPanel, parCode, prolonger, retourDirect, terminerConnexion, verifierCode } from './session.js';

const PAGE_MAX = 1024 * 1024;
const CODE_MAX = 1024;
const IMAGE_MAX = 5 * 1024 * 1024;
const PUBLICATIONS_PAR_MINUTE = 10;
const SHA = /^[0-9a-f]{40,64}$/;
const AUTEUR_MAX = 60;
const RESUME_MAX = 200;
const FORMATS = [
  ['png', /^\x89PNG\r\n\x1a\n/],
  ['jpg', /^\xff\xd8\xff/],
  ['webp', /^RIFF[\s\S]{4}WEBPVP8[ LX]/],
  ['gif', /^GIF8[79]a/],
];

const exiger = (user, grade, message) => {
  if (!auMoins(user, grade)) throw new HttpError(403, message);
};

const exigerEcriture = (user) => exiger(user, 'redacteur', 'Ton accès est en lecture seule.');

const peutModifier = (user, categorie) => auMoins(user, 'redacteur') && (user.categories.length === 0 || user.categories.includes(categorie));

const exigerCategorie = (user, categorie) => {
  if (!peutModifier(user, categorie)) throw new HttpError(403, `Ton grade ne permet pas de modifier la catégorie ${categorie ?? 'de cette page'}.`);
};

const verifierSha = (sha) => {
  if (typeof sha !== 'string' || !SHA.test(sha)) throw new HttpError(400, 'Version de la page invalide. Recharge la page.');
  return sha;
};

const nettoyer = (texte) =>
  texte
    .toWellFormed()
    .replace(/[\p{Cc}\u202a-\u202e\u2066-\u2069@#]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const lireAuteur = (user) => Array.from(nettoyer(user.name)).slice(0, AUTEUR_MAX).join('').trim() || 'Staff';

const lireResume = (resume = '') => {
  if (typeof resume !== 'string') throw new HttpError(400, 'Le résumé doit être du texte.');
  const texte = nettoyer(resume);
  if (texte.length > RESUME_MAX) throw new HttpError(400, `Le résumé est trop long : ${RESUME_MAX} caractères au maximum.`);
  return texte;
};

const verifierCommit = (commit) => {
  if (typeof commit !== 'string' || !SHA.test(commit)) throw new HttpError(400, 'Version demandée invalide.');
  return commit;
};

const lireStaff = async (env, { entetes }) => {
  const user = await lireSession(env, entetes);
  if (tropDeDemandes(`staff ${user.id}`, 60)) throw new HttpError(429, 'Trop de demandes. Attends une minute.');
  return user;
};

const limiterPublications = (user) => {
  if (tropDeDemandes(`publication ${user.id}`, PUBLICATIONS_PAR_MINUTE)) throw new HttpError(429, 'Trop de publications d’un coup. Attends une minute, puis réessaie.');
};

const retour = (env, erreur, cookies, recherche = '') => ({ status: 302, location: `${env.SITE_URL}/staff/${recherche}${erreur ? `#erreur=${erreur}` : ''}`, cookies });

const RETOUR = `const retour = new URLSearchParams(location.hash.slice(1));
const etat = retour.get('state') ?? new URLSearchParams(location.search).get('state');
history.replaceState(null, '', location.pathname);
fetch('jeton', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jeton: retour.get('access_token'), etat }) })
  .then((reponse) => reponse.json())
  .then(({ suite }) => location.replace(suite ?? '/staff/#erreur=attente'), () => location.replace('/staff/#erreur=discord'));`;

const lireImage = (data) => {
  if (typeof data !== 'string' || data.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new HttpError(400, 'Image illisible. Réessaie avec un autre fichier.');
  const octets = Buffer.from(data, 'base64');
  if (octets.length > IMAGE_MAX) throw new HttpError(413, 'Image trop lourde (5 Mo maximum).');
  const format = FORMATS.find(([, signature]) => signature.test(octets.toString('latin1', 0, 16)))?.[0];
  if (!format) throw new HttpError(400, 'Format d’image non pris en charge (PNG, JPG, WebP ou GIF).');
  return { octets, format };
};

const routes = {
  'GET /etat': async (env, { entetes }) => {
    await lireSession(env, entetes).catch(() => null);
    return { ouvert: true, parCode: parCode(env), ...lireEtat(entetes) };
  },

  'POST /code': async (env, demande) => {
    if (!parCode(env)) throw new HttpError(404, 'Introuvable.');
    return envoyerCode(env, await demande.lireJson(CODE_MAX), demande.ip);
  },

  'POST /connexion': async (env, demande) => {
    if (!parCode(env)) throw new HttpError(404, 'Introuvable.');
    const { user, cookies } = await verifierCode(env, await demande.lireJson(CODE_MAX));
    noter(env.JOURNAL_STAFF, user, 'connexion');
    return { corps: { ok: true }, cookies };
  },

  'GET /entree': async (env, { entetes, parametres }) => {
    if (entetes['sec-fetch-site'] !== 'same-site') throw new HttpError(403, 'Origine refusée.');
    try {
      const { user, cookies } = await verifierCode(env, Object.fromEntries(parametres));
      noter(env.JOURNAL_STAFF, user, 'connexion');
      return retour(env, undefined, cookies, '?panel');
    } catch (error) {
      if (!(error instanceof HttpError)) throw error;
      return retour(env, error.status === 403 ? 'pas-staff' : 'expire', undefined, '?panel');
    }
  },

  'GET /login': async (env) => {
    if (parCode(env)) return retour(env);
    const { adresse, cookies } = demarrerConnexion(env);
    return { status: 302, location: adresse, cookies };
  },

  'GET /callback': async (env, demande) => {
    if (retourDirect(env)) return { status: 200, script: RETOUR };
    const { user, erreur, cookies } = await terminerConnexion(env, { ...demande, etat: demande.parametres.get('state'), code: demande.parametres.get('code') });
    if (user) noter(env.JOURNAL_STAFF, user, 'connexion');
    return retour(env, erreur, cookies);
  },

  'POST /jeton': async (env, demande) => {
    if (!retourDirect(env)) throw new HttpError(404, 'Introuvable.');
    const { jeton, etat } = await demande.lireJson(CODE_MAX);
    const { user, erreur, cookies } = await terminerConnexion(env, { ...demande, etat, jeton });
    if (user) noter(env.JOURNAL_STAFF, user, 'connexion');
    return { corps: { suite: retour(env, erreur).location }, cookies };
  },

  'POST /logout': async (env, { entetes }) => {
    const { user, cookies } = fermerSession(entetes);
    if (user) noter(env.JOURNAL_STAFF, user, 'deconnexion');
    return { corps: { ok: true }, cookies };
  },

  'GET /panel': async (env, { entetes }) => {
    const { adresse } = await ouvrirPanel(env, entetes);
    return { status: 302, location: adresse };
  },

  'GET /me': async (env, { entetes }) => lireSession(env, entetes),

  'GET /pages': async (env, demande) => {
    const user = await lireStaff(env, demande);
    const pages = await listerPages(env);
    return pages.map(({ path, title, category, lisible }) => ({ path, title, category, editable: lisible && peutModifier(user, category) }));
  },

  'GET /page': async (env, demande) => {
    await lireStaff(env, demande);
    const path = verifierChemin(demande.parametres.get('path'));
    const { sha, data, illisibles, body } = await ouvrirPage(env, path);
    return { path, sha, data, illisibles, body };
  },

  'PUT /page': async (env, demande) => {
    const user = await lireStaff(env, demande);
    exigerEcriture(user);
    const { path, sha, data, body, resume } = await demande.lireJson(PAGE_MAX);
    verifierChemin(path);
    if (sha) verifierSha(sha);
    else exiger(user, 'editeur', 'Ton grade ne permet pas de créer une page.');
    const composer = (ancienne) => {
      if (ancienne) exigerCategorie(user, ancienne.data.category);
      const page = ecrirePage(ancienne ?? lirePage(''), data, body);
      exigerCategorie(user, page.data.category);
      return page.texte;
    };
    const signature = { action: sha ? 'modification' : 'creation', auteur: lireAuteur(user), resume: lireResume(resume ?? '') };
    const nouveau = await enregistrerPage(env, path, sha, composer, () => limiterPublications(user), signature);
    if (nouveau !== sha) noter(env.JOURNAL_STAFF, user, sha ? 'modification' : 'creation', { page: path, avant: sha || null, apres: nouveau });
    return { sha: nouveau };
  },

  'DELETE /page': async (env, demande) => {
    const user = await lireStaff(env, demande);
    exiger(user, 'admin', 'Seuls les responsables peuvent retirer une page du site.');
    const { path, sha, resume } = await demande.lireJson(PAGE_MAX);
    verifierChemin(path);
    verifierSha(sha);
    const signature = { action: 'retrait', auteur: lireAuteur(user), resume: lireResume(resume ?? '') };
    limiterPublications(user);
    await retirerPage(env, path, sha, signature);
    noter(env.JOURNAL_STAFF, user, 'retrait', { page: path, avant: sha });
    return { ok: true };
  },

  'GET /historique': async (env, demande) => {
    await lireStaff(env, demande);
    const path = verifierChemin(demande.parametres.get('path'));
    const page = Number(demande.parametres.get('page') ?? 1);
    if (!Number.isInteger(page) || page < 1 || page > 1000) throw new HttpError(400, 'Numéro de page invalide.');
    return listerVersions(env, path, page);
  },

  'GET /version': async (env, demande) => {
    await lireStaff(env, demande);
    const path = verifierChemin(demande.parametres.get('path'));
    return ouvrirVersion(env, path, verifierCommit(demande.parametres.get('commit')));
  },

  'GET /retirees': async (env, demande) => {
    const user = await lireStaff(env, demande);
    exiger(user, 'admin', 'Seuls les responsables voient les pages retirées.');
    return listerRetirees(env);
  },

  'PUT /restaurer': async (env, demande) => {
    const user = await lireStaff(env, demande);
    exiger(user, 'editeur', 'Ton grade ne permet pas de restaurer une version.');
    const { path, sha, commit, resume } = await demande.lireJson(PAGE_MAX);
    verifierChemin(path);
    if (sha === null) exiger(user, 'admin', 'Seuls les responsables peuvent remettre une page retirée.');
    else verifierSha(sha);
    verifierCommit(commit);
    const signature = { action: 'restauration', auteur: lireAuteur(user), resume: lireResume(resume ?? ''), version: commit };
    const source = await sourceDeVersion(env, path, commit);
    const nouveau = await enregistrerPage(env, path, sha, () => source, () => limiterPublications(user), signature);
    if (nouveau !== sha) noter(env.JOURNAL_STAFF, user, 'restauration', { page: path, avant: sha, apres: nouveau, commit });
    return { sha: nouveau };
  },

  'POST /image': async (env, demande) => {
    const user = await lireStaff(env, demande);
    exigerEcriture(user);
    if (tropDeDemandes(`image ${user.id}`, 10)) throw new HttpError(429, 'Trop d’images d’un coup. Attends une minute.');
    const { data } = await demande.lireJson(Math.ceil(IMAGE_MAX / 3) * 4 + 1024);
    const { octets, format } = lireImage(data);
    const nom = `${new Date().toISOString().slice(0, 10)}-${randomUUID().slice(0, 8)}.${format}`;
    await ajouterImage(env, nom, octets.toString('base64'));
    noter(env.JOURNAL_STAFF, user, 'image', { image: nom, octets: octets.length });
    return { src: `/images/uploads/${nom}` };
  },
};

const verifierOrigine = (env, { methode, entetes }) => {
  if (methode === 'GET') return;
  if (entetes.origin !== new URL(env.SITE_URL).origin) throw new HttpError(403, 'Origine refusée.');
  if (!/^application\/json\b/i.test(entetes['content-type'] ?? '')) throw new HttpError(415, 'Format refusé.');
};

export const repondre = async (env, demande) => {
  const cle = `${demande.methode} ${demande.chemin}`;
  if (!Object.hasOwn(routes, cle)) return { status: 404, corps: { error: 'Introuvable.' } };
  try {
    verifierOrigine(env, demande);
    const resultat = await routes[cle](env, demande);
    const reponse = resultat.status || resultat.cookies ? { status: 200, ...resultat } : { status: 200, corps: resultat };
    return reponse.cookies ? reponse : { ...reponse, cookies: prolonger(demande.entetes) };
  } catch (error) {
    if (error instanceof HttpError) return { status: error.status, corps: { error: error.message } };
    console.error(error);
    return { status: 500, corps: { error: 'Erreur du serveur. Réessaie dans un instant.' } };
  }
};
