import { HttpError } from './erreurs.js';

export const CATEGORIES = ['Règlement', 'Services publics', 'Légal', 'Illégal'];

const CHEMIN = /^content\/wiki\/(?:[a-z0-9][a-z0-9-]{0,79}\/){0,2}[a-z0-9][a-z0-9-]{0,79}\.md$/;
const ENTETE = /^\ufeff?---[ \t]*\n(?:([\s\S]*?)\n)?---[ \t]*(?:\n|$)/;
const CORPS_MAX = 60_000;
const SECTIONS_MAX = 100;
const CELLULES_MAX = 2000;
const MISE_EN_FORME_MAX = 1_000_000;
const SUITE_DE_SIGNES = /[^\s\p{L}\p{N}]{300}/u;
const SEPARATION_DE_TABLEAU = /^[\s>|:*+\d.)-]*$/;
const TROP_DE_COLONNES = /^(?:(?:\\.|[^|\\\n])*\|){20}/m;
const IMAGE = /^(?:uploads\/)?([\w-]{1,80})(?:\.(?:jpe?g|png|webp|gif))?$/;
const TEXTES = {
  title: ['Le titre', 120],
  card: ['Le titre court', 80],
  description: ['La description', 400],
  tag: ['L’étiquette', 40],
};
const NOMBRES = { order: ['L’ordre', 0, 999], starter: ['Le rang de départ', 1, 99] };
const JOURS = { date: 'La date', updated: 'La date de mise à jour' };
const CHAMPS = ['title', 'card', 'description', 'category', 'order', 'starter', 'image', 'tag', 'date', 'updated', 'essentiel'];

export const verifierChemin = (chemin) => {
  if (typeof chemin !== 'string' || !CHEMIN.test(chemin)) throw new HttpError(400, 'Chemin de page invalide.');
  return chemin;
};

export const estPage = (chemin) => CHEMIN.test(chemin);

export const adresse = (chemin) => chemin.slice('content/wiki/'.length, -'.md'.length).split('/').filter((partie) => partie !== 'index').join('/');

const lireValeur = (brut) => {
  const texte = brut.trim();
  if (/^(?:|~|null)$/.test(texte)) return null;
  if (/^"(?:[^"\\]|\\.)*"$/.test(texte)) {
    try {
      return JSON.parse(texte);
    } catch {
      return undefined;
    }
  }
  if (/^'(?:[^']|'')*'$/.test(texte)) return texte.slice(1, -1).replaceAll("''", "'");
  if (/^(?:0|-?[1-9]\d*)$/.test(texte)) return Number(texte);
  if (/^[[\]{}&*!|>%@`"'#,]|^[-?:](?:\s|$)|:(?:\s|$)|\s#/.test(texte)) return undefined;
  return texte;
};

const lireBloc = ([premiere, ...suite]) => {
  const debut = premiere.slice(premiere.indexOf(':') + 1);
  const lignes = suite.filter((ligne) => /^\s*[^\s#]/.test(ligne));
  if (!lignes.length) return debut.trim() === '[]' ? [] : lireValeur(debut);
  if (debut.trim()) return undefined;
  const valeurs = lignes.map((ligne) => /^\s*- (.*)$/.exec(ligne)?.[1]).map((valeur) => (valeur === undefined ? undefined : lireValeur(valeur)));
  return valeurs.includes(undefined) ? undefined : valeurs;
};

const lireChamp = (cle, bloc) => {
  const valeur = lireBloc(bloc);
  if (valeur === undefined || valeur === null) return valeur;
  if (cle === 'essentiel') return [valeur].flat().filter((phrase) => phrase !== null).map(String);
  if (Array.isArray(valeur)) return undefined;
  return Object.hasOwn(TEXTES, cle) ? String(valeur) : valeur;
};

export const lirePage = (source) => {
  const texte = source.replace(/\r\n?/g, '\n');
  const entete = ENTETE.exec(texte);
  if (!entete) return { blocs: new Map(), data: {}, illisibles: [], body: texte.trim() };
  const blocs = new Map();
  let bloc = null;
  for (const ligne of (entete[1] ?? '').split('\n')) {
    const cle = /^([\w-]+):(?:\s|$)/.exec(ligne)?.[1];
    if (cle && !blocs.has(cle)) blocs.set(cle, (bloc = [ligne]));
    else if (bloc && !cle && /^(?:\s|- |#|$)/.test(ligne)) bloc.push(ligne);
    else if (ligne.trim() && !ligne.startsWith('#')) throw new HttpError(422, 'L’en-tête de cette page est abîmé. Il faut le corriger sur GitHub avant de la modifier ici.');
  }
  const lus = CHAMPS.filter((cle) => blocs.has(cle)).map((cle) => [cle, lireChamp(cle, blocs.get(cle))]);
  return {
    blocs,
    data: Object.fromEntries(lus.filter(([, valeur]) => valeur !== undefined && valeur !== null)),
    illisibles: lus.filter(([, valeur]) => valeur === undefined).map(([cle]) => cle),
    body: texte.slice(entete[0].length).trim(),
  };
};

const uneLigne = (valeur, nom, max) => {
  if (typeof valeur !== 'string') throw new HttpError(400, `${nom} doit être du texte.`);
  const texte = valeur.toWellFormed().replace(/[\s\p{Cc}]+/gu, ' ').trim();
  if (texte.length > max) throw new HttpError(400, `${nom} dépasse la limite : ${texte.length} caractères pour ${max} au maximum.`);
  return texte;
};

const estJour = (valeur) => typeof valeur === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valeur) && new Date(valeur).toJSON()?.startsWith(valeur);

const verifierChamp = (cle, valeur) => {
  if (valeur === null || valeur === '') return null;
  if (Object.hasOwn(TEXTES, cle)) return uneLigne(valeur, ...TEXTES[cle]) || null;
  if (cle === 'category') {
    if (!CATEGORIES.includes(valeur)) throw new HttpError(400, `Choisis une catégorie : ${CATEGORIES.join(', ')}.`);
    return valeur;
  }
  if (Object.hasOwn(NOMBRES, cle)) {
    const [nom, min, max] = NOMBRES[cle];
    if (!Number.isInteger(valeur) || valeur < min || valeur > max) throw new HttpError(400, `${nom} doit être un nombre entier entre ${min} et ${max}.`);
    return valeur;
  }
  if (Object.hasOwn(JOURS, cle)) {
    if (!estJour(valeur)) throw new HttpError(400, `${JOURS[cle]} doit être au format AAAA-MM-JJ.`);
    return valeur;
  }
  if (cle === 'image') {
    const nom = typeof valeur === 'string' && IMAGE.exec(valeur)?.[1];
    if (!nom || nom in {}) throw new HttpError(400, 'Nom d’image invalide.');
    return valeur;
  }
  if (!Array.isArray(valeur)) throw new HttpError(400, 'L’essentiel doit être une liste de phrases.');
  const phrases = valeur.map((phrase) => uneLigne(phrase, 'Une phrase de l’essentiel', 300)).filter(Boolean);
  if (phrases.length > 12) throw new HttpError(400, 'L’essentiel est trop long : 12 phrases au maximum.');
  return phrases.length ? phrases : null;
};

const ecrireBloc = (cle, valeur) =>
  Array.isArray(valeur) ? [`${cle}:`, ...valeur.map((phrase) => `  - ${JSON.stringify(phrase)}`)] : [`${cle}: ${JSON.stringify(valeur)}`];

const additionner = (blocs, mesurer) => blocs.reduce((total, bloc) => total + mesurer(bloc), 0);

const compterCellules = (bloc) => {
  const lignes = bloc.split('\n');
  const colonnes = lignes.filter((ligne) => ligne.includes('|') && SEPARATION_DE_TABLEAU.test(ligne)).map((ligne) => ligne.match(/-+/g)?.length ?? 0);
  return Math.max(0, ...colonnes) * lignes.length;
};

const verifierCorps = (body) => {
  if (typeof body !== 'string') throw new HttpError(400, 'Le contenu de la page est invalide.');
  const texte = body.toWellFormed().replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n\t]/gu, '').trim();
  if (!texte) throw new HttpError(400, 'La page est vide : écris au moins une ligne avant de publier.');
  if (texte.length > CORPS_MAX) throw new HttpError(400, `La page est trop longue : ${CORPS_MAX} caractères au maximum.`);
  if ((texte.match(/^## /gm) ?? []).length > SECTIONS_MAX) throw new HttpError(400, `La page a trop de sections : ${SECTIONS_MAX} au maximum.`);
  if (TROP_DE_COLONNES.test(texte)) throw new HttpError(400, 'Un tableau a trop de colonnes : 18 au maximum.');
  if (SUITE_DE_SIGNES.test(texte)) throw new HttpError(400, 'Une suite de signes est trop longue : raccourcis-la avant de publier.');
  const blocs = texte.split(/\n[ \t]*\n/);
  if (additionner(blocs, compterCellules) > CELLULES_MAX) throw new HttpError(400, `Les tableaux de la page sont trop grands : ${CELLULES_MAX} cases au maximum.`);
  if (additionner(blocs, (bloc) => (bloc.match(/[*_~]/g)?.length ?? 0) ** 2) > MISE_EN_FORME_MAX) {
    throw new HttpError(400, 'Un paragraphe contient trop de gras, d’italique ou de signes * _ ~ : sépare-le en plusieurs paragraphes.');
  }
  return texte;
};

export const ecrirePage = (ancienne, data, body) => {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) throw new HttpError(400, 'Les informations de la page sont invalides.');
  const texte = verifierCorps(body);
  const blocs = new Map(ancienne.blocs);
  const finale = { ...ancienne.data };
  for (const cle of CHAMPS.filter((champ) => Object.hasOwn(data, champ) && data[champ] !== undefined)) {
    if (Object.hasOwn(finale, cle) && JSON.stringify(finale[cle]) === JSON.stringify(data[cle])) continue;
    const valeur = verifierChamp(cle, data[cle]);
    if (valeur === null && !Object.hasOwn(finale, cle)) continue;
    if (valeur === null) {
      blocs.delete(cle);
      delete finale[cle];
    } else {
      blocs.set(cle, ecrireBloc(cle, valeur));
      finale[cle] = valeur;
    }
  }
  if (typeof finale.title !== 'string' || !finale.title.trim()) throw new HttpError(400, 'Donne un titre à la page avant de publier.');
  if (!CATEGORIES.includes(finale.category)) throw new HttpError(400, `Choisis une catégorie : ${CATEGORIES.join(', ')}.`);
  return { data: finale, texte: `---\n${[...blocs.values()].flat().join('\n')}\n---\n\n${texte}\n` };
};
