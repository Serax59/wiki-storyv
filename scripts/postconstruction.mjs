import { createHash } from 'node:crypto';
import { readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { brotliCompress, constants, gzip } from 'node:zlib';

const DOSSIER = resolve(process.argv[2] ?? 'out');
const TEXTES = new Set(['.html', '.css', '.js', '.mjs', '.json', '.xml', '.txt', '.svg', '.webmanifest']);
const TAILLE_MIN = 1024;
const PARALLELE = 8;
const BALISE_CHARSET = /<meta charSet="utf-8"\/>(?:<meta http-equiv="Content-Security-Policy" content="[^"]*"\/>)?/;
const SCRIPT = /<script\b([^>]*)>([\s\S]*?)<\/script>/g;
const DONNEES = [/^self\.__next_f\.push\((.+)\)$/s, /^\(globalThis\["TURBOPACK"\] \|\| \(globalThis\["TURBOPACK"\] = \[\]\)\)\.push\((.+)\);?$/s];
const APPEL_REACT = /\$R[CSRX]\(("[^;]*)\)$/;

const compresserBr = promisify(brotliCompress);
const compresserGz = promisify(gzip);

const reactServeur = createRequire(import.meta.url).resolve('next/dist/compiled/react-dom/cjs/react-dom-server.node.production.js');
const scriptsReact = (await readFile(reactServeur, 'utf8')).replace(/\\n/g, '\n').replace(/\\(["'])/g, '$1');

const DEPART = Object.values(JSON.parse(await readFile(new URL('../lib/depart.json', import.meta.url), 'utf8')));

const estJson = (texte) => {
  try {
    JSON.parse(texte);
    return true;
  } catch {
    return false;
  }
};

const estReconnu = (code) => {
  if (code === '(self.__next_f=self.__next_f||[]).push([0])' || DEPART.includes(code)) return true;
  if (DONNEES.some((motif) => estJson(motif.exec(code)?.[1]))) return true;
  const appel = APPEL_REACT.exec(code);
  if (appel && !estJson(`[${appel[1]}]`)) return false;
  const moteur = appel ? code.slice(0, appel.index) : code;
  return !moteur || (/^(?:\$R|requestAnimationFrame\(function\(\)\{\$RT=)/.test(moteur) && scriptsReact.includes(moteur));
};

const empreinte = (code) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`;

const proteger = (page, html) => {
  const empreintes = new Set();
  const reste = html.replace(SCRIPT, (_, attributs, code) => {
    if (/\ssrc="/.test(attributs) || /\stype="application\/(?:ld\+)?json"/.test(attributs)) return '';
    if (!estReconnu(code)) throw new Error(`${page} contient un script inconnu : ${code.slice(0, 120)}`);
    empreintes.add(empreinte(code));
    return '';
  });
  if (/<script\b/i.test(reste)) throw new Error(`${page} contient une balise script mal fermée`);
  if (!BALISE_CHARSET.test(html)) throw new Error(`${page} n’a pas de balise charset`);
  const images = page.startsWith('staff') ? "'self' data: blob: https://cdn.discordapp.com" : "'self' data:";
  const regles = [
    "default-src 'self'",
    `script-src ${["'self'", ...empreintes].join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src ${images}`,
    "connect-src 'self' https://headless.tebex.io",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
  ].join('; ');
  return html.replace(BALISE_CHARSET, () => `<meta charSet="utf-8"/><meta http-equiv="Content-Security-Policy" content="${regles}"/>`);
};

const ecrireVersions = async (fichier, contenu) => {
  const brotli = { params: { [constants.BROTLI_PARAM_QUALITY]: constants.BROTLI_MAX_QUALITY, [constants.BROTLI_PARAM_SIZE_HINT]: contenu.length } };
  const versions = contenu.length < TAILLE_MIN ? [] : [['.br', await compresserBr(contenu, brotli)], ['.gz', await compresserGz(contenu, { level: 9 })]];
  await Promise.all(['.br', '.gz'].map((suffixe) => rm(`${fichier}${suffixe}`, { force: true })));
  await Promise.all(versions.filter(([, octets]) => octets.length < contenu.length).map(([suffixe, octets]) => writeFile(`${fichier}${suffixe}`, octets)));
};

const fichiers = (await readdir(DOSSIER, { recursive: true, withFileTypes: true }))
  .filter((entree) => entree.isFile() && TEXTES.has(extname(entree.name)))
  .map((entree) => join(entree.parentPath, entree.name));
const pages = new Map();
for (const fichier of fichiers.filter((nom) => nom.endsWith('.html') && !/google[0-9a-f]+\.html$/.test(nom))) {
  pages.set(fichier, proteger(fichier.slice(DOSSIER.length + 1).replaceAll('\\', '/'), await readFile(fichier, 'utf8')));
}
if (!pages.size) throw new Error(`Aucune page dans ${DOSSIER}`);
await Promise.all([...pages].map(([fichier, html]) => writeFile(fichier, html)));

const attente = [...fichiers];
await Promise.all(
  Array.from({ length: PARALLELE }, async () => {
    for (let fichier = attente.pop(); fichier; fichier = attente.pop()) await ecrireVersions(fichier, await readFile(fichier));
  }),
);
