import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { HttpError } from './src/erreurs.js';
import { repondre } from './src/handler.js';
import { tropDeDemandes, visiteur } from './src/limites.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const PORT = Number(process.env.PORT || 3100);
const METHODES = ['GET', 'PUT', 'POST', 'DELETE'];
const PAR_MINUTE = 120;
const CONNEXIONS_PAR_MINUTE = 10;

const sansBarre = (adresse) => adresse?.replace(/\/+$/, '');
const env = { ...process.env, SITE_URL: sansBarre(process.env.SITE_URL), API_URL: sansBarre(process.env.API_URL) };
const manquants = [
  ...['DISCORD_CLIENT_ID', ...(process.env.BOT_URL ? [] : ['DISCORD_CLIENT_SECRET']), 'STAFF_GUILD_ID', 'REPO'].filter((cle) => !env[cle]),
  ...['SITE_URL', 'API_URL'].filter((cle) => !URL.canParse(env[cle])),
];
const ouvert = manquants.length === 0;
if (!ouvert) console.error(`Espace staff fermé, il manque : ${manquants.join(', ')}`);

const lireJson = async (req, max) => {
  if (Number(req.headers['content-length'] ?? 0) > max) throw new HttpError(413, 'Envoi trop lourd.');
  const morceaux = [];
  let taille = 0;
  try {
    for await (const morceau of req) {
      taille += morceau.length;
      if (taille > max) break;
      morceaux.push(morceau);
    }
  } catch {
    throw new HttpError(400, 'Envoi interrompu.');
  }
  if (taille > max) throw new HttpError(413, 'Envoi trop lourd.');
  let corps;
  try {
    corps = JSON.parse(Buffer.concat(morceaux).toString('utf8'));
  } catch {
    throw new HttpError(400, 'Demande illisible.');
  }
  if (typeof corps !== 'object' || corps === null || Array.isArray(corps)) throw new HttpError(400, 'Demande illisible.');
  return corps;
};

const envoyer = (req, res, { status, corps, script, location, cookies = [] }) => {
  if (res.headersSent || res.destroyed) return;
  const texte = script ? `<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="dark"><title>Connexion</title><p>Connexion en cours…</p><script>${script}</script></html>` : corps === undefined ? '' : JSON.stringify(corps);
  res.writeHead(status, {
    'content-type': `${script ? 'text/html' : 'application/json'}; charset=utf-8`,
    'content-length': Buffer.byteLength(texte),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'content-security-policy': `default-src 'none'; frame-ancestors 'none'${script ? `; connect-src 'self'; script-src 'sha256-${createHash('sha256').update(script).digest('base64')}'` : ''}`,
    ...(location ? { location } : {}),
    ...(cookies.length ? { 'set-cookie': cookies } : {}),
    ...(req.complete ? {} : { connection: 'close' }),
  });
  res.end(texte);
};

const refuser = (status, error) => ({ status, corps: { error } });

const traiter = async (req) => {
  if (!METHODES.includes(req.method)) return refuser(405, 'Méthode refusée.');
  const url = URL.parse(req.url, 'http://api');
  if (!url?.pathname.startsWith('/api/')) return refuser(404, 'Introuvable.');
  const chemin = url.pathname.slice('/api'.length);
  const connexion = ['/login', '/callback', '/entree'].includes(chemin);
  const versSite = (erreur) => ({ status: 302, location: `${env.SITE_URL}/staff/#erreur=${erreur}` });
  const ip = visiteur(req);
  if (tropDeDemandes(ip, PAR_MINUTE)) return refuser(429, 'Trop de demandes. Attends une minute.');
  if (!ouvert) {
    if (chemin === '/etat') return { status: 200, corps: { ouvert: false, connecte: false, admin: false } };
    return connexion && URL.canParse(env.SITE_URL) ? versSite('ferme') : refuser(503, 'L’Espace staff n’est pas encore ouvert.');
  }
  if (connexion && tropDeDemandes(`connexion ${ip}`, CONNEXIONS_PAR_MINUTE)) return versSite('attente');
  if (['/code', '/connexion', '/jeton'].includes(chemin) && tropDeDemandes(`connexion ${ip}`, CONNEXIONS_PAR_MINUTE)) return refuser(429, 'Trop de connexions d’un coup. Attends une minute, puis réessaie.');
  return repondre(env, { methode: req.method, chemin, parametres: url.searchParams, entetes: req.headers, ip, lireJson: (max) => lireJson(req, max) });
};

const serveur = createServer((req, res) => {
  traiter(req)
    .catch((error) => {
      if (!req.destroyed) console.error(error);
      return refuser(500, 'Erreur du serveur. Réessaie dans un instant.');
    })
    .then((reponse) => envoyer(req, res, reponse));
});
serveur.headersTimeout = 10_000;
serveur.requestTimeout = 60_000;
serveur.listen(PORT, '127.0.0.1', () => console.info(`Espace staff du wiki prêt sur le port ${PORT}`));
