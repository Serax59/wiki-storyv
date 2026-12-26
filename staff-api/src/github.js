import { HttpError } from './erreurs.js';
import { adresse, estPage, lirePage } from './page.js';

const GITHUB = 'https://api.github.com';
const ARBRE_MS = 10_000;
const CONFLIT = 'Quelqu’un a modifié cette page depuis que tu l’as ouverte. Copie ton texte, recharge la page, puis reprends tes changements.';
const RETIREE = 'Cette page a été retirée du site depuis que tu l’as ouverte.';
const EXISTE = 'Une page existe déjà à cette adresse. Change le titre.';
const HORS_HISTORIQUE = 'Cette version ne fait pas partie de l’historique de la page.';
const ABSENTE = 'La page n’existe pas dans cette version : elle venait d’être retirée.';
const ILLISIBLE = 'Cette version de la page est illisible : il faut la corriger sur GitHub.';
const VERSIONS_PAR_PAGE = 30;
const PAGES_MAX = 20;
const LIGNE = /^(Auteur|Action|Résumé|Historique) : (.*)$/;
const ACTIONS = ['creation', 'modification', 'restauration', 'retrait'];
const VERBES = { creation: 'création', modification: 'modification', restauration: 'restauration', retrait: 'retrait' };

const SANS_CLE = 'La publication n’est pas encore ouverte : la clé GitHub du site manque. Ton texte n’a pas été enregistré, copie-le.';

const branche = (env) => env.BRANCH || 'main';

const appeler = async (env, chemin, { methode = 'GET', corps, messages = {} } = {}) => {
  if (methode !== 'GET' && !env.GITHUB_TOKEN) throw new HttpError(503, SANS_CLE);
  let reponse;
  try {
    reponse = await fetch(`${env.GITHUB_API || GITHUB}/repos/${env.REPO}${chemin}`, {
      method: methode,
      body: corps && JSON.stringify(corps),
      signal: AbortSignal.timeout(20_000),
      headers: {
        ...(env.GITHUB_TOKEN ? { authorization: `Bearer ${env.GITHUB_TOKEN}` } : {}),
        accept: 'application/vnd.github+json',
        'user-agent': 'storyv-wiki-staff',
        ...(corps ? { 'content-type': 'application/json' } : {}),
      },
    });
    if (reponse.ok) return await reponse.json();
  } catch (error) {
    console.error(`GitHub injoignable : ${methode} ${chemin} (${error.name})`);
    throw new HttpError(504, 'GitHub ne répond pas. Réessaie dans un instant.');
  }
  const message = messages[reponse.status];
  if (message) throw new HttpError(409, message);
  console.error(`GitHub a répondu ${reponse.status} : ${methode} ${chemin}`);
  if (reponse.status === 404 && methode === 'GET') throw new HttpError(404, 'Page introuvable.');
  if (reponse.status === 429 || reponse.headers.get('x-ratelimit-remaining') === '0') throw new HttpError(503, 'GitHub limite les demandes. Réessaie dans quelques minutes.');
  throw new HttpError(502, `GitHub a refusé la demande (${reponse.status}).`);
};

let arbre = { fin: 0, fichiers: [] };
let titres = new Map();
let file = Promise.resolve();

const enSerie = (tache) => {
  const suite = file.then(tache);
  file = suite.catch(() => {});
  return suite;
};

const ecrire = async (env, chemin, options, retrouver = async () => null) => {
  try {
    return await appeler(env, `/contents/${chemin}`, options);
  } catch (error) {
    const resultat = [502, 504].includes(error.status) ? await retrouver() : null;
    if (!resultat) throw error;
    return resultat;
  } finally {
    arbre.fin = 0;
  }
};

const redigerMessage = (chemin, { action, auteur, resume, version }) =>
  [
    `Wiki : ${VERBES[action]} de ${nomCourt(chemin)}`,
    '',
    `Auteur : ${auteur}`,
    `Action : ${action}`,
    ...(resume ? [`Résumé : ${resume}`] : []),
    ...(version ? [`Version : ${version}`] : []),
  ].join('\n');

const lireCommit = ({ sha, commit }) => {
  const [sujet, ...lignes] = commit.message.split('\n');
  const cles = new Map();
  for (const ligne of lignes) {
    const [, cle, valeur] = LIGNE.exec(ligne.trimEnd()) ?? [];
    if (cle && !cles.has(cle)) cles.set(cle, valeur.trim());
  }
  const deduite = sujet.startsWith('Wiki : création de ') ? 'creation' : sujet.startsWith('Wiki : retrait de ') ? 'retrait' : 'modification';
  return {
    cachee: cles.get('Historique') === 'non',
    version: {
      commit: sha,
      date: commit.committer.date,
      auteur: cles.get('Auteur') || null,
      action: ACTIONS.find((action) => action === cles.get('Action')) ?? deduite,
      resume: cles.get('Résumé') || null,
    },
  };
};

const listerCommits = (env, chemin, page, parPage) =>
  appeler(env, `/commits?sha=${encodeURIComponent(branche(env))}&path=${encodeURIComponent(chemin)}&per_page=${parPage}&page=${page}`);

const parcourirCommits = async (env, chemin, visiter) => {
  for (let page = 1; page <= PAGES_MAX; page += 1) {
    const commits = await listerCommits(env, chemin, page, 100);
    const trouve = commits.find(visiter);
    if (trouve || commits.length < 100) return trouve ?? null;
  }
  return null;
};

const trouverCommit = async (env, chemin, commit) => {
  const trouve = await parcourirCommits(env, chemin, ({ sha }) => sha === commit);
  if (!trouve) throw new HttpError(404, HORS_HISTORIQUE);
  return trouve;
};

const lireSource = async (env, chemin, commit) => {
  try {
    const { content } = await appeler(env, `/contents/${chemin}?ref=${commit}`);
    return decoder(content);
  } catch (error) {
    if (error.status === 404) return null;
    throw error;
  }
};

const interpreter = (source) => {
  try {
    const { data, body } = lirePage(source);
    return { data, body };
  } catch {
    return null;
  }
};

export const listerVersions = async (env, chemin, page) => {
  const commits = await listerCommits(env, chemin, page, VERSIONS_PAR_PAGE);
  const suite = commits.length === VERSIONS_PAR_PAGE;
  const lus = commits.map(lireCommit);
  const premiere = !suite && lus.at(-1);
  if (premiere && premiere.version.action === 'modification') premiere.version.action = 'creation';
  return { versions: lus.filter(({ cachee }) => !cachee).map(({ version }) => version), suite };
};

export const ouvrirVersion = async (env, chemin, commit) => {
  const trouve = await trouverCommit(env, chemin, commit);
  const parent = trouve.parents[0]?.sha;
  const [source, avant] = await Promise.all([lireSource(env, chemin, commit), parent ? lireSource(env, chemin, parent) : null]);
  const contenu = source === null ? { data: null, body: null } : interpreter(source);
  if (!contenu) throw new HttpError(422, ILLISIBLE);
  const { version } = lireCommit(trouve);
  if (avant === null && version.action === 'modification') version.action = 'creation';
  return { ...version, ...contenu, precedente: avant === null ? null : interpreter(avant) ?? { data: {}, body: avant } };
};

export const sourceDeVersion = async (env, chemin, commit) => {
  await trouverCommit(env, chemin, commit);
  const source = await lireSource(env, chemin, commit);
  if (source === null) throw new HttpError(409, ABSENTE);
  if (!interpreter(source)?.data.title) throw new HttpError(422, ILLISIBLE);
  return source;
};

const retraits = new Map();

const pagesRetireesPar = async (env, { sha, commit }) => {
  const sujet = commit.message.split('\n')[0];
  const nom = /^Wiki : retrait de (.+)$/.exec(sujet)?.[1];
  if (nom) return [`content/wiki/${nom}.md`];
  if (/^Wiki : (?:modification|création|restauration) de /.test(sujet)) return [];
  if (!retraits.has(sha)) {
    const { files = [] } = await appeler(env, `/commits/${sha}`);
    retraits.set(sha, files.flatMap((fichier) => (fichier.status === 'removed' ? [fichier.filename] : fichier.status === 'renamed' ? [fichier.previous_filename] : [])));
  }
  return retraits.get(sha);
};

export const listerRetirees = async (env) => {
  const commits = [];
  await parcourirCommits(env, 'content/wiki', (commit) => void commits.push(commit));
  arbre.fin = 0;
  const vues = new Set((await listerFichiers(env)).map(({ path }) => path));
  const retirees = [];
  for (const commit of commits) {
    for (const path of await pagesRetireesPar(env, commit)) {
      if (!estPage(path) || vues.has(path)) continue;
      vues.add(path);
      retirees.push({ path, retrait: lireCommit(commit).version });
    }
  }
  const trouvees = await Promise.all(
    retirees.map(async ({ path, retrait }) => {
      const [, derniere] = await listerCommits(env, path, 1, 2);
      return derniere ? { path, commit: derniere.sha, date: retrait.date, auteur: retrait.auteur } : null;
    }),
  );
  return trouvees.filter(Boolean);
};

const listerFichiers = async (env) => {
  if (arbre.fin > Date.now()) return arbre.fichiers;
  const { tree } = await appeler(env, `/git/trees/${encodeURIComponent(branche(env))}?recursive=1`);
  arbre = { fin: Date.now() + ARBRE_MS, fichiers: tree.filter((fichier) => fichier.type === 'blob' && estPage(fichier.path)) };
  return arbre.fichiers;
};

const nomCourt = (chemin) => chemin.slice('content/wiki/'.length, -'.md'.length);
const decoder = (contenu) => Buffer.from(contenu, 'base64').toString('utf8');

const lireTitre = async (env, sha) => {
  const { content } = await appeler(env, `/git/blobs/${sha}`);
  try {
    const { data } = lirePage(decoder(content));
    return { title: data.title ?? '', category: data.category ?? '', lisible: true };
  } catch {
    return { title: '', category: '', lisible: false };
  }
};

export const listerPages = async (env) => {
  const fichiers = await listerFichiers(env);
  const connus = new Map(await Promise.all(fichiers.map(async ({ sha }) => [sha, titres.get(sha) ?? (await lireTitre(env, sha))])));
  titres = connus;
  return fichiers.map(({ path, sha }) => ({ path, ...connus.get(sha) }));
};

export const ouvrirPage = async (env, chemin, messages) => {
  const { sha, content } = await appeler(env, `/contents/${chemin}?ref=${encodeURIComponent(branche(env))}`, { messages });
  const source = decoder(content);
  return { sha, source, ...lirePage(source) };
};

const relirePage = (env, chemin) => ouvrirPage(env, chemin).catch((error) => (error.status === 404 ? null : undefined));

export const enregistrerPage = (env, chemin, sha, composer, autoriser, signature) =>
  enSerie(async () => {
    const ancienne = sha ? await ouvrirPage(env, chemin, { 404: RETIREE }) : null;
    const texte = composer(ancienne);
    const retrouver = async () => {
      const enLigne = await relirePage(env, chemin);
      return enLigne?.source === texte ? { content: enLigne } : null;
    };
    if (ancienne?.source === texte) return ancienne.sha;
    if (ancienne && ancienne.sha !== sha) throw new HttpError(409, CONFLIT);
    if (!ancienne) {
      arbre.fin = 0;
      const prises = (await listerFichiers(env)).filter(({ path }) => adresse(path) === adresse(chemin));
      const dejaPubliee = prises.some(({ path }) => path === chemin) && (await retrouver());
      if (dejaPubliee) return dejaPubliee.content.sha;
      if (!adresse(chemin) || prises.length) throw new HttpError(409, EXISTE);
    }
    autoriser();
    const options = {
      methode: 'PUT',
      corps: {
        message: redigerMessage(chemin, signature),
        content: Buffer.from(texte).toString('base64'),
        branch: branche(env),
        ...(sha ? { sha } : {}),
      },
      messages: { 409: CONFLIT, 422: sha ? CONFLIT : EXISTE },
    };
    const { content } = await ecrire(env, chemin, options, retrouver);
    return content.sha;
  });

export const retirerPage = (env, chemin, sha, signature) =>
  enSerie(() => {
    const options = {
      methode: 'DELETE',
      corps: { message: redigerMessage(chemin, signature), sha, branch: branche(env) },
      messages: { 404: RETIREE, 409: CONFLIT, 422: CONFLIT },
    };
    return ecrire(env, chemin, options, async () => (await relirePage(env, chemin)) === null);
  });

export const ajouterImage = (env, nom, contenu) =>
  enSerie(() =>
    ecrire(env, `public/images/uploads/${nom}`, {
      methode: 'PUT',
      corps: { message: 'Wiki : ajout d’une image', content: contenu, branch: branche(env) },
    }),
  );
