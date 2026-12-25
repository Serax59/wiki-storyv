// Serveur de l'Espace staff du wiki Story V (Node 22, sans dépendance).
// - /api/... : connexion Discord + publication sur GitHub (voir src/handler.js)
// - le reste : sert le wiki construit (STATIC_DIR), si tu veux l'héberger sur ton domaine.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { execFile } from 'node:child_process';
import { handle } from './src/handler.js';

if (existsSync('.env')) process.loadEnvFile('.env');

const REQUIRED = ['DISCORD_CLIENT_ID', 'DISCORD_CLIENT_SECRET', 'GITHUB_TOKEN', 'SESSION_SECRET', 'STAFF_GUILD_ID', 'SITE_URL', 'API_URL', 'REPO'];
const missing = REQUIRED.filter((key) => !process.env[key]);
if (!['ROLES_ADMIN', 'ROLES_EDITEUR', 'ROLES_REDACTEUR'].some((key) => process.env[key])) missing.push('ROLES_ADMIN (au moins un grade)');
if (missing.length) {
  console.error(`Il manque dans .env : ${missing.join(', ')}`);
  process.exit(1);
}

const PORT = Number(process.env.PORT || 3100);
const STATIC_DIR = process.env.STATIC_DIR ? resolve(process.env.STATIC_DIR) : null;

// Le wiki construit vit dans la branche site-vps du dépôt : on la récupère toutes les minutes,
// pour que chaque publication de l'Espace staff arrive en ligne toute seule.
if (STATIC_DIR && existsSync(join(STATIC_DIR, '.git'))) {
  const pull = () =>
    execFile('git', ['-C', STATIC_DIR, 'pull', '--ff-only', '--quiet'], (error) => {
      if (error) {
        // La branche est réécrite à chaque build : on se recale sur la version distante.
        execFile('git', ['-C', STATIC_DIR, 'fetch', '--quiet', 'origin', 'site-vps'], () =>
          execFile('git', ['-C', STATIC_DIR, 'reset', '--hard', '--quiet', 'origin/site-vps'], () => {}),
        );
      }
    });
  pull();
  setInterval(pull, 60_000);
}
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.xml': 'application/xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain',
};

const serveStatic = async (pathname, res) => {
  let file = normalize(join(STATIC_DIR, decodeURIComponent(pathname)));
  if (!file.startsWith(STATIC_DIR)) return false;
  try {
    if ((await stat(file)).isDirectory()) file = join(file, 'index.html');
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
    res.end(body);
    return true;
  } catch {
    return false;
  }
};

const readBody = (req) =>
  new Promise((ok, fail) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => ok(Buffer.concat(chunks)));
    req.on('error', fail);
  });

createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host ?? 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    const body = ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : await readBody(req);
    const response = await handle(new Request(url, { method: req.method, headers: req.headers, body }), process.env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
    return;
  }
  if (STATIC_DIR && (await serveStatic(url.pathname, res))) return;
  if (STATIC_DIR && (await serveStatic('/404.html', res))) return;
  res.writeHead(404).end('Introuvable');
}).listen(PORT, () => console.log(`Espace staff du wiki prêt sur le port ${PORT}`));
