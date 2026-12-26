import { Marked, type Token, type Tokens } from 'marked';

export type Texte = { title: string; card?: string; description?: string; category?: string; essentiel?: string[]; body: string };
export type Morceau = { type: 'egal' | 'retire' | 'ajoute'; texte: string };
export type Changement = { section: string; nature: 'ajout' | 'retrait' | 'modification'; avant: Morceau[]; apres: Morceau[] };

type Mot = { espace: string; texte: string; forme: string };
type Bloc = { section: string; genre: string; mots: Mot[]; cle: string; compte?: Map<string, number> };
type Pas = 'egal' | 'retire' | 'ajoute';

const ECARTS_MAX = 2000;
const PAIRES_MAX = 40_000;
const BANDE = 20;
const RESSEMBLANCE_MIN = 0.4;
const INTRODUCTION = 'Introduction';
const ENTITES: Record<string, string> = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const BALISES: Record<string, string> = { mark: 'surligné', b: 'gras', strong: 'gras', i: 'italique', em: 'italique', del: 'barré' };

const lexeur = new Marked({ gfm: true });

const decouper = (texte: string, forme: string, mots: Mot[]) => {
  const lisible = texte.replace(/&(?:nbsp|amp|lt|gt|quot|#39);/g, (entite) => ENTITES[entite]!);
  for (const [, espace, mot] of lisible.matchAll(/(\s*)([\p{L}\p{N}\p{M}]+|[^\s\p{L}\p{N}\p{M}])/gu)) mots.push({ espace: espace ? ' ' : '', texte: mot!, forme });
  if (/\s$/.test(lisible)) mots.push({ espace: ' ', texte: '', forme: '' });
};

const lireEnLigne = (jetons: Token[] | undefined, formes: string[], mots: Mot[], ouvertes: string[]) => {
  const forme = () => [...new Set([...formes, ...ouvertes])].sort().join(', ');
  for (const jeton of jetons ?? []) {
    const enfants = (jeton as Tokens.Generic).tokens;
    if (jeton.type === 'strong') lireEnLigne(enfants, [...formes, 'gras'], mots, ouvertes);
    else if (jeton.type === 'em') lireEnLigne(enfants, [...formes, 'italique'], mots, ouvertes);
    else if (jeton.type === 'del') lireEnLigne(enfants, [...formes, 'barré'], mots, ouvertes);
    else if (jeton.type === 'link') {
      const { href, text } = jeton as Tokens.Link;
      lireEnLigne(enfants, href === text || href === `mailto:${text}` ? formes : [...formes, `lien vers ${href}`], mots, ouvertes);
    } else if (jeton.type === 'image') decouper(`Image : ${(jeton as Tokens.Image).text}`, `fichier ${(jeton as Tokens.Image).href}`, mots);
    else if (jeton.type === 'br') decouper(' ↵ ', forme(), mots);
    else if (jeton.type === 'codespan') decouper((jeton as Tokens.Codespan).text, [forme(), 'code'].filter(Boolean).join(', '), mots);
    else if (jeton.type === 'html') {
      const source = (jeton as Tokens.HTML).text.trim();
      const balise = /^<(\/?)(mark|b|i|em|strong|del)\b([^>]*)>$/i.exec(source);
      if (balise) {
        const nom = balise[2]!.toLowerCase();
        if (balise[1]) {
          const rang = ouvertes.findLastIndex((ouverte) => ouverte === BALISES[nom] || (nom === 'strong' && ouverte === 'important'));
          if (rang >= 0) ouvertes.splice(rang, 1);
        } else ouvertes.push(/\bimp\b/.test(balise[3]!) ? 'important' : BALISES[nom]!);
      } else decouper(/^<br\s*\/?>$/i.test(source) ? ' ↵ ' : source, forme(), mots);
    } else if (enfants) lireEnLigne(enfants, formes, mots, ouvertes);
    else decouper((jeton as Tokens.Text).text ?? jeton.raw, forme(), mots);
  }
};

const creerBloc = (section: string, genre: string, mots: Mot[]): Bloc => {
  const utiles: Mot[] = [];
  let espace = '';
  for (const mot of mots) {
    if (!mot.texte) espace = ' ';
    else {
      utiles.push(espace && utiles.length ? { ...mot, espace } : utiles.length ? mot : { ...mot, espace: '' });
      espace = '';
    }
  }
  return { section, genre, mots: utiles, cle: `${genre}\u0001${utiles.map((mot) => `${mot.espace}${mot.texte}\u0002${mot.forme}`).join('\u0001')}` };
};

const lireCorps = (corps: string) => {
  const blocs: Bloc[] = [];
  let section = INTRODUCTION;
  const enMots = (jetons: Token[] | undefined) => {
    const mots: Mot[] = [];
    lireEnLigne(jetons, [], mots, []);
    return mots;
  };
  const ajouter = (genre: string, mots: Mot[]) => {
    const bloc = creerBloc(section, genre, mots);
    if (bloc.mots.length) blocs.push(bloc);
  };
  const lire = (jetons: Token[], genre: string, niveau: number) => {
    for (const jeton of jetons) {
      if (jeton.type === 'heading') {
        const { depth, tokens } = jeton as Tokens.Heading;
        const mots = enMots(tokens);
        if (depth <= 2) section = mots.map((mot) => mot.espace + mot.texte).join('').trim() || INTRODUCTION;
        ajouter(depth <= 2 ? 'titre de section' : 'sous-titre', mots);
      } else if (jeton.type === 'list') {
        const { items, ordered } = jeton as Tokens.List;
        for (const item of items) {
          const nom = `${niveau ? 'sous-puce' : 'puce'}${ordered ? ' numérotée' : ''}`;
          const enfants = item.tokens.filter((enfant) => enfant.type !== 'list' && enfant.type !== 'space' && enfant.type !== 'checkbox');
          ajouter(nom, enfants.flatMap((enfant) => [...enMots((enfant as Tokens.Generic).tokens ?? [enfant]), { espace: ' ', texte: '', forme: '' }]));
          lire(item.tokens.filter((enfant) => enfant.type === 'list'), genre, niveau + 1);
        }
      } else if (jeton.type === 'table') {
        const { header, rows } = jeton as Tokens.Table;
        [header, ...rows].forEach((ligne, rang) => {
          const mots = ligne.flatMap((cellule, colonne) => [...(colonne ? [{ espace: ' ', texte: '|', forme: '' }, { espace: ' ', texte: '', forme: '' }] : []), ...enMots(cellule.tokens)]);
          ajouter(rang ? 'ligne de tableau' : 'en-tête de tableau', mots);
        });
      } else if (jeton.type === 'blockquote') lire((jeton as Tokens.Blockquote).tokens, 'citation', niveau);
      else if (jeton.type === 'code') {
        for (const ligne of (jeton as Tokens.Code).text.split('\n')) {
          const mots: Mot[] = [];
          decouper(ligne, '', mots);
          ajouter('code', mots);
        }
      } else if (jeton.type === 'hr') ajouter('séparateur', [{ espace: '', texte: '———', forme: '' }]);
      else if (jeton.type === 'html') ajouter(genre, enMots(lexeur.Lexer.lexInline((jeton as Tokens.HTML).text.trim(), lexeur.defaults)));
      else if (jeton.type !== 'space' && jeton.type !== 'def') ajouter(genre, enMots((jeton as Tokens.Generic).tokens ?? [jeton]));
    }
  };
  lire(lexeur.lexer(corps), 'paragraphe', 0);
  return blocs;
};

const champ = (section: string, valeur = '') => {
  const mots: Mot[] = [];
  decouper(valeur, '', mots);
  const bloc = creerBloc(section, 'champ', mots);
  return bloc.mots.length ? [bloc] : [];
};

const suivre = (a: string[], b: string[]): Pas[] => {
  let debut = 0;
  while (debut < a.length && debut < b.length && a[debut] === b[debut]) debut += 1;
  let fin = 0;
  while (fin < a.length - debut && fin < b.length - debut && a[a.length - 1 - fin] === b[b.length - 1 - fin]) fin += 1;
  const n = a.length - debut - fin;
  const m = b.length - debut - fin;
  const egaux = (nombre: number) => new Array<Pas>(nombre).fill('egal');
  const tout = () => [...new Array<Pas>(n).fill('retire'), ...new Array<Pas>(m).fill('ajoute')];
  const milieu = () => {
    if (!n || !m) return tout();
    const max = Math.min(n + m, ECARTS_MAX);
    const v = new Int32Array(2 * max + 3);
    const centre = max + 1;
    const traces: Int32Array[] = [];
    for (let d = 0; d <= max; d += 1) {
      for (let k = -d; k <= d; k += 2) {
        let x = k === -d || (k !== d && v[centre + k - 1]! < v[centre + k + 1]!) ? v[centre + k + 1]! : v[centre + k - 1]! + 1;
        while (x < n && x - k < m && a[debut + x] === b[debut + x - k]) x += 1;
        v[centre + k] = x;
        if (x >= n && x - k >= m) return remonter(traces, d);
      }
      traces.push(v.slice(centre - d, centre + d + 1));
    }
    return tout();
  };
  const remonter = (traces: Int32Array[], ecarts: number) => {
    const pas: Pas[] = [];
    let x = n;
    let y = m;
    for (let d = ecarts; d > 0; d -= 1) {
      const v = traces[d - 1]!;
      const lire = (k: number) => v[k + d - 1] ?? 0;
      const k = x - y;
      const ajout = k === -d || (k !== d && lire(k - 1) < lire(k + 1));
      const avant = ajout ? k + 1 : k - 1;
      const departX = lire(avant);
      const departY = departX - avant;
      const apresX = ajout ? departX : departX + 1;
      while (x > apresX) {
        pas.push('egal');
        x -= 1;
        y -= 1;
      }
      pas.push(ajout ? 'ajoute' : 'retire');
      x = departX;
      y = departY;
    }
    while (x > 0) {
      pas.push('egal');
      x -= 1;
    }
    return pas.reverse();
  };
  return [...egaux(debut), ...milieu(), ...egaux(fin)];
};

const compter = (bloc: Bloc) => {
  if (!bloc.compte) {
    bloc.compte = new Map();
    for (const { texte } of bloc.mots) bloc.compte.set(texte, (bloc.compte.get(texte) ?? 0) + 1);
  }
  return bloc.compte;
};

const ressemblance = (a: Bloc, b: Bloc) => {
  const total = a.mots.length + b.mots.length;
  if ((2 * Math.min(a.mots.length, b.mots.length)) / total < RESSEMBLANCE_MIN) return 0;
  const autre = compter(b);
  let communs = 0;
  for (const [texte, nombre] of compter(a)) communs += Math.min(nombre, autre.get(texte) ?? 0);
  const note = (2 * communs) / total;
  return note < RESSEMBLANCE_MIN ? 0 : note;
};

const apparier = (retires: Bloc[], ajoutes: Bloc[]) => {
  const n = retires.length;
  const m = ajoutes.length;
  const serre = n * m > PAIRES_MAX;
  const scores = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  const choix = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      const proche = !serre || Math.abs(j - Math.round((i * m) / n)) <= BANDE;
      const note = proche ? ressemblance(retires[i]!, ajoutes[j]!) : 0;
      const paire = note ? note + scores[i + 1]![j + 1]! : 0;
      scores[i]![j] = Math.max(paire, scores[i + 1]![j]!, scores[i]![j + 1]!);
      choix[i]![j] = paire && paire === scores[i]![j] ? 1 : 0;
    }
  }
  const couples: [Bloc | null, Bloc | null][] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && choix[i]![j]) couples.push([retires[i++]!, ajoutes[j++]!]);
    else if (i < n && (j >= m || scores[i + 1]![j]! >= scores[i]![j + 1]!)) couples.push([retires[i++]!, null]);
    else couples.push([null, ajoutes[j++]!]);
  }
  return couples;
};

const assembler = (mots: Mot[]) => mots.map((mot, rang) => (rang ? mot.espace : '') + mot.texte).join('');

const pousser = (morceaux: Morceau[], type: Morceau['type'], mots: Mot[], note = '') => {
  if (!mots.length) return;
  let dernier = morceaux.at(-1);
  let espace = dernier ? mots[0]!.espace : '';
  if (dernier?.type === 'egal' && type !== 'egal') {
    dernier.texte += espace;
    espace = '';
  }
  const texte = `${espace}${assembler(mots)}${note}`;
  if (dernier?.type === type) dernier.texte += texte;
  else morceaux.push({ type, texte });
};

const formesDe = (mots: Mot[]) => [...new Set(mots.map((mot) => mot.forme).filter(Boolean))].join(', ') || 'sans mise en forme';

const comparerMots = (a: Bloc, b: Bloc): Changement => {
  const cle = (mot: Mot) => `${mot.texte}\u0002${mot.forme}`;
  const pas = suivre(a.mots.map(cle), b.mots.map(cle));
  const avant: Morceau[] = [];
  const apres: Morceau[] = [];
  const genreChange = a.genre !== b.genre;
  let i = 0;
  let j = 0;
  let retires: Mot[] = [];
  let ajoutes: Mot[] = [];
  const vider = () => {
    const miseEnForme = retires.length > 0 && retires.map((mot) => mot.texte).join(' ') === ajoutes.map((mot) => mot.texte).join(' ');
    pousser(avant, 'retire', retires, miseEnForme ? ` (${formesDe(retires)})` : '');
    pousser(apres, 'ajoute', ajoutes, miseEnForme ? ` (${formesDe(ajoutes)})` : '');
    retires = [];
    ajoutes = [];
  };
  for (const sens of pas) {
    if (sens === 'retire') retires.push(a.mots[i++]!);
    else if (sens === 'ajoute') ajoutes.push(b.mots[j++]!);
    else {
      vider();
      pousser(avant, 'egal', [a.mots[i++]!]);
      pousser(apres, 'egal', [b.mots[j++]!]);
    }
  }
  vider();
  const memes = [...avant, ...apres].every((morceau) => morceau.type === 'egal');
  if (genreChange) {
    avant.push({ type: 'retire', texte: ` (${a.genre})` });
    apres.push({ type: 'ajoute', texte: ` (${b.genre})` });
  } else if (memes) {
    avant.push({ type: 'retire', texte: ' (ancien espacement)' });
    apres.push({ type: 'ajoute', texte: ' (nouvel espacement)' });
  }
  return { section: b.section, nature: 'modification', avant, apres };
};

const seul = (bloc: Bloc, nature: 'ajout' | 'retrait'): Changement => {
  const morceaux: Morceau[] = [{ type: nature === 'ajout' ? 'ajoute' : 'retire', texte: assembler(bloc.mots) }];
  return { section: bloc.section, nature, avant: nature === 'retrait' ? morceaux : [], apres: nature === 'ajout' ? morceaux : [] };
};

const comparerBlocs = (a: Bloc[], b: Bloc[]) => {
  const changements: Changement[] = [];
  let i = 0;
  let j = 0;
  let retires: Bloc[] = [];
  let ajoutes: Bloc[] = [];
  const vider = () => {
    for (const [ancien, nouveau] of apparier(retires, ajoutes)) {
      changements.push(ancien && nouveau ? comparerMots(ancien, nouveau) : ancien ? seul(ancien, 'retrait') : seul(nouveau!, 'ajout'));
    }
    retires = [];
    ajoutes = [];
  };
  for (const sens of suivre(a.map((bloc) => bloc.cle), b.map((bloc) => bloc.cle))) {
    if (sens === 'retire') retires.push(a[i++]!);
    else if (sens === 'ajoute') ajoutes.push(b[j++]!);
    else {
      vider();
      i += 1;
      j += 1;
    }
  }
  vider();
  return changements;
};

const comparerChamp = (section: string, avant?: string, apres?: string) => {
  const a = champ(section, avant);
  const b = champ(section, apres);
  if (!a[0] || !b[0]) return comparerBlocs(a, b);
  return a[0].cle === b[0].cle ? [] : [comparerMots(a[0], b[0])];
};

export const comparer = (avant: Texte | null, apres: Texte | null): Changement[] => {
  if (!avant || !apres) return [];
  const essentiel = (texte: Texte) => (texte.essentiel ?? []).flatMap((phrase) => champ('L’essentiel', phrase));
  return [
    ...comparerChamp('Titre', avant.title, apres.title),
    ...comparerChamp('Titre', avant.card, apres.card),
    ...comparerChamp('Description', avant.description, apres.description),
    ...comparerChamp('Catégorie', avant.category, apres.category),
    ...comparerBlocs(essentiel(avant), essentiel(apres)),
    ...comparerBlocs(lireCorps(avant.body), lireCorps(apres.body)),
  ];
};
