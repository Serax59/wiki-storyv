export type SearchEntry = {
  href: string;
  title: string;
  category: string;
  description: string;
  sectionTitles: string[];
  text: string;
  question?: boolean;
};

type Word = { plain: string; stem: string; count: number };
type Term = Word & { meanings: Word[] };
type Fields = { title: Word[]; sections: Word[]; description: Word[]; text: Word[]; phrases: string };
type Measure = (term: Term, word: Word) => number;

const WORD = /[\p{L}\p{M}\p{N}]+/gu;
const PLAIN_WORD = /[a-z0-9]+/g;
const STOP_WORDS = new Set(
  'ai apres as au aux avant avec avoir ce ces cette combien comment dans de des du elle en est et etre faire fait faut il ils je la le les leur ma mais me mes moi mon ne nous on ou par pas peut peux pour pourquoi qu quand que quel quelle quelles quels qui quoi sa se ses si son sont sur ta te tes toi ton tu un une vos votre vous'.split(' '),
);
const TERMS_MAX = 8;
const TYPO_MIN = 4;
const SHORT_WORD = 5;
const SAME = 1;
const START = 0.8;
const INSIDE = 0.6;
const TYPO = 0.4;
const PARTIAL = 0.001;

const simplify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae');

const stemOf = (word: string) => (word.length > 3 ? word.replace(/[sx]$/, '') : word);

const sounds = new Map<string, string>();

const soundOf = ({ stem }: Word) => {
  const known = sounds.get(stem);
  if (known !== undefined) return known;
  const sound = stem
    .replace(/qu?|c(?![ehiy])/g, 'k')
    .replace(/ph/g, 'f')
    .replace(/y/g, 'i')
    .replace(/z/g, 's')
    .replace(/(.)\1+/g, '$1');
  sounds.set(stem, sound);
  return sound;
};

const toWord = (plain: string, count = 1): Word => ({ plain, stem: stemOf(plain), count });

const SYNONYMS = new Map(
  Object.entries({
    metier: 'travail travailler job boulot taf',
    'police lspd': 'flic policier keuf',
    ems: 'medecin medcin ambulance ambulancier',
    weazel: 'journaliste',
    avertissement: 'warn',
    triche: 'cheat cheater tricheur',
    drogue: 'weed',
    pub: 'publicite',
    redemarrage: 'reboot',
    'postule recrutement': 'candidature',
    'deco deconnecter': 'deconnexion',
    'installer relier connexion': 'connecter',
    gratuit: 'payant',
    staff: 'moderateur modo admin',
    mort: 'mourir',
    cellule: 'prison',
    deban: 'unban',
    debuter: 'commencer',
    vol: 'voler voleur',
    fusillade: 'gunfight',
    enlevement: 'kidnapping kidnapper',
    renvoyer: 'virer licencier',
  }).flatMap(([written, typed]) => typed.split(' ').map((word) => [word, written.split(' ').map((plain) => toWord(plain))] as const)),
);

const tokensOf = (value: string) => (simplify(value).match(PLAIN_WORD) ?? []).filter((token) => token.length > 1);

const countWords = (tokens: string[]) => {
  const counts = new Map<string, number>();
  for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
  return [...counts].map(([plain, count]) => toWord(plain, count));
};

const termsOf = (query: string) => {
  const words = countWords(tokensOf(query));
  const meaningful = words.filter(({ plain }) => !STOP_WORDS.has(plain));
  return (meaningful.length ? meaningful : words).slice(0, TERMS_MAX).map((word): Term => ({ ...word, meanings: [word, ...(SYNONYMS.get(word.stem) ?? [])] }));
};

const phraseOf = (tokens: string[]) => ` ${tokens.filter((token) => !STOP_WORDS.has(token)).map(stemOf).join(' ')} `;

const oneTypoApart = (a: string, b: string) => {
  if (Math.abs(a.length - b.length) > 1) return false;
  const shortest = Math.min(a.length, b.length);
  let start = 0;
  while (start < shortest && a[start] === b[start]) start += 1;
  let end = 0;
  while (end < shortest - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end += 1;
  const restA = a.slice(start, a.length - end);
  const restB = b.slice(start, b.length - end);
  return (restA.length < 2 && restB.length < 2) || (restA.length === 2 && restA === `${restB[1]}${restB[0]}`);
};

const likeness = (term: Word, word: Word) => {
  if (word.stem === term.stem) return SAME;
  if (word.plain.startsWith(term.plain)) return START;
  return term.stem.length >= TYPO_MIN && word.plain.includes(term.stem) ? INSIDE : 0;
};

const exact: Measure = (term, word) => term.meanings.reduce((top, meaning) => Math.max(top, likeness(meaning, word)), 0);

const same: Measure = (term, word) => (exact(term, word) === SAME ? SAME : 0);

const approximate: Measure = (term, word) => {
  if (term.plain.length < TYPO_MIN || word.plain.length < TYPO_MIN - 1) return 0;
  const [typed, written] = [soundOf(term), soundOf(word)];
  if (term.plain.length <= SHORT_WORD && typed[0] !== written[0]) return 0;
  if (oneTypoApart(term.plain, word.plain) || oneTypoApart(typed, written)) return TYPO;
  return term.plain.length > TYPO_MIN && oneTypoApart(typed, written.slice(0, typed.length)) ? TYPO / 2 : 0;
};

const best = (words: Word[], term: Term, measure: Measure) => words.reduce((top, word) => Math.max(top, measure(term, word)), 0);

const occurrences = (words: Word[], term: Term, measure: Measure) =>
  words.reduce((total, word) => total + (measure(term, word) ? word.count : 0), 0);

const fieldsCache = new WeakMap<SearchEntry, Fields>();

const fieldsOf = (entry: SearchEntry) => {
  const cached = fieldsCache.get(entry);
  if (cached) return cached;
  const tokens = tokensOf(entry.text);
  const fields = {
    title: countWords(tokensOf(entry.question ? '' : entry.title)),
    sections: countWords(tokensOf((entry.question ? [entry.title] : entry.sectionTitles).join(' '))),
    description: countWords(tokensOf(entry.description)),
    text: countWords(tokens),
    phrases: phraseOf(tokens),
  };
  fieldsCache.set(entry, fields);
  return fields;
};

const pointsFor = ({ title, sections, description, text }: Fields, term: Term, measure: Measure) => {
  const inTitle = best(title, term, measure);
  return (
    inTitle * 1000 +
    (inTitle ? 50 / title.length : 0) +
    best(sections, term, measure) * 100 +
    best(description, term, measure) * 10 +
    best(text, term, measure) +
    Math.min(occurrences(text, term, measure), 50) / 100
  );
};

export const searchEntries = (entries: SearchEntry[], query: string) => {
  const terms = termsOf(query);
  if (!terms.length) return [];
  const phrase = phraseOf(tokensOf(query));
  const results = entries.map((entry) => ({ entry, found: 0, score: terms.length > 1 && fieldsOf(entry).phrases.includes(phrase) ? 150 : 0 }));
  let exactTerms = 0;
  for (const term of terms) {
    for (const measure of [exact, approximate]) {
      const points = entries.map((entry) => pointsFor(fieldsOf(entry), term, measure));
      if (!points.some(Boolean)) continue;
      if (measure === exact) exactTerms += 1;
      const whole = entries.map((entry) => pointsFor(fieldsOf(entry), term, same));
      const partial = whole.some(Boolean) ? PARTIAL : 1;
      results.forEach((result, i) => {
        result.found += points[i]! ? 1 : 0;
        result.score += whole[i]! || points[i]! * partial;
      });
      break;
    }
  }
  const mostFound = Math.max(...results.map(({ found }) => found));
  if (!mostFound || (mostFound < terms.length && Math.min(mostFound, exactTerms) < terms.length / 2)) return [];
  return results
    .filter(({ found }) => found === mostFound || (terms.length > 2 && found === terms.length - 1))
    .sort((a, b) => b.found - a.found || b.score - a.score)
    .map(({ entry }) => entry);
};

const tidy = (excerpt: string) => excerpt.replace(/ (?=[,.)])/g, '').replace(/([.!?…])…$/, '$1');

const placesOf = (text: string) => [...text.matchAll(WORD)].map((found) => ({ start: found.index, end: found.index + found[0].length, word: toWord(simplify(found[0])) }));

export type Hit = { rank: number; start: number; end: number; quality: number };

export const hitsIn = (texts: string[], query: string): Hit[][] => {
  const places = texts.map(placesOf);
  const hits = texts.map((): Hit[] => []);
  termsOf(query).forEach((term, rank) => {
    const measure = places.flat().some(({ word }) => exact(term, word)) ? exact : approximate;
    places.forEach((words, i) => {
      for (const { start, end, word } of words) {
        const quality = measure(term, word);
        if (quality) hits[i]!.push({ rank, start, end, quality });
      }
    });
  });
  return hits;
};

export const snippet = (text: string, query: string, size = 140) => {
  const places = placesOf(text);
  const hits = hitsIn([text], query)[0]!;
  const coverage = (from: number) => {
    const reached = hits.filter(({ start }) => start >= from && start < from + size / 2);
    return [...new Set(reached.map(({ rank }) => rank))].reduce(
      (total, rank) => total + Math.max(...reached.filter((hit) => hit.rank === rank).map(({ quality }) => quality)),
      0,
    );
  };
  const target = hits.map(({ start }) => ({ start, value: coverage(start) })).sort((a, b) => b.value - a.value || a.start - b.start)[0]?.start ?? 0;
  const nearest = Math.max(0, target - 50);
  const sentence = [...text.slice(nearest, target).matchAll(/[.!?…] (?=\S)/g)].at(-1);
  const begin = nearest === 0 ? 0 : sentence ? nearest + sentence.index + 2 : (places.find(({ start }) => start >= nearest)?.start ?? 0);
  const opening = begin && !sentence ? '…' : '';
  if (begin + size >= text.length) return tidy(`${opening}${text.slice(begin)}`);
  const end = text.lastIndexOf(' ', begin + size);
  return tidy(`${opening}${text.slice(begin, end > begin ? end : begin + size).replace(/[\s,;:(]+$/, '')}…`);
};
