import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';
import { ancreDe } from './ancre';
import { remplir } from './membres';
import { rendreSite, sansNumeros, texteBrut, titreBrut, typographie, typographieHtml } from './rendu';

const ROOT = path.join(process.cwd(), 'content');
const HEADER = /^\ufeff?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/;
const IMAGE_NAME = /^(?:[\w-]+\/)*[\w-]+(?:\.[a-z]{3,4})?$/i;

export type Section = { id: string; title: string; plainTitle: string; html: string; text: string };

export type Doc = {
  slug: string[];
  href: string;
  title: string;
  plainTitle: string;
  card: string;
  description: string;
  category: string;
  order: number;
  starter: number | null;
  essentiel: string[];
  image: string | null;
  date: string | null;
  updated: string | null;
  tag: string | null;
  intro: string;
  sections: Section[];
  text: string;
};

export type Collection = 'wiki' | 'guides' | 'actualites';

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const toText = (value: unknown): string => {
  if (typeof value === 'string') return value.replace(/\s+/g, ' ').trim();
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (isRecord(value)) return Object.entries(value).map(([key, inner]) => `${key} : ${toText(inner)}`).join(', ');
  return '';
};

const toNumber = (value: unknown) => {
  const number = typeof value === 'string' ? Number(value.trim() || NaN) : value;
  return typeof number === 'number' && Number.isFinite(number) ? number : null;
};

const toDay = (value: unknown) => {
  const day = toText(value).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day)) ? day : null;
};

const toLines = (value: unknown) => {
  const lines = (Array.isArray(value) ? value : [value]).map(toText).filter(Boolean);
  return [...new Set(lines)].map(typographie);
};

const readPage = (file: string) => {
  const source = remplir(fs.readFileSync(file, 'utf8'));
  const header = HEADER.exec(source);
  const body = header ? source.slice(header[0].length) : source;
  try {
    const data = load(header?.[1] || '{}', { maxAliases: 0 });
    return { data: isRecord(data) ? data : {}, body };
  } catch {
    console.warn(`En-tête illisible : ${path.relative(ROOT, file)}`);
    return { data: {}, body };
  }
};

const cellulesDe = (ligne: string) => [...ligne.matchAll(/<t[hd]\b[^>]*>(.*?)<\/t[hd]>/gs)].map(([, cellule]) => cellule!.replace(/\.$/, ''));

const tableauEnPhrases = (html: string) =>
  html.replace(/<table>.*?<\/table>/gs, (tableau) => {
    const [titres = [], ...lignes] = [...tableau.matchAll(/<tr>(.*?)<\/tr>/gs)].map(([, ligne]) => cellulesDe(ligne!));
    return lignes.map(([nom, ...reste]) => (reste.length === 1 ? `${nom} : ${reste[0]}. ` : `${[nom, ...reste.map((cellule, i) => `${titres[i + 1]} : ${cellule}`)].join('. ')}. `)).join('');
  });

const splitSections = (body: string, title: string, numerotee: boolean) => {
  const parts = body.split(/^## +(.+)$/m);
  const intro = rendreSite(parts[0]!.trim(), title);
  const used = new Set<string>();
  const sections: Section[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const rawTitle = parts[i]!.trim();
    const plainTitle = titreBrut(rawTitle) || `Section ${sections.length + 1}`;
    const base = ancreDe(rawTitle) || `section-${sections.length + 1}`;
    let id = base;
    for (let copy = 2; used.has(id); copy += 1) id = `${base}-${copy}`;
    used.add(id);
    const html = rendreSite(parts[i + 1]!.trim(), plainTitle, numerotee ? sections.length + 1 : undefined);
    sections.push({ id, title: typographie(plainTitle), plainTitle, html: typographieHtml(html), text: texteBrut(tableauEnPhrases(sansNumeros(html))) });
  }
  return { intro, sections };
};

const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return entry.name.endsWith('.md') ? [full] : [];
  });

const loadDoc = (collection: Collection, file: string): Doc => {
  const rel = path.relative(path.join(ROOT, collection), file).replace(/\.md$/, '');
  const slug = rel.split(path.sep).filter((part) => part !== 'index');
  const { data, body } = readPage(file);
  const name = (slug.at(-1) ?? collection).replace(/-/g, ' ');
  const plainTitle = toText(data.title).replace(/’/g, "'") || `${name.charAt(0).toUpperCase()}${name.slice(1)}`;
  const { intro, sections } = splitSections(body, plainTitle, collection === 'wiki' && slug[0] === 'reglement' && slug.length > 1);
  const text = [texteBrut(tableauEnPhrases(intro)), ...sections.map((s) => `${s.plainTitle}. ${s.text}`)].join(' ').trim();
  const image = toText(data.image);
  return {
    slug,
    href: `/${collection}/${slug.length ? `${slug.join('/')}/` : ''}`,
    title: typographie(plainTitle),
    plainTitle,
    card: typographie(toText(data.card) || plainTitle),
    description: typographie(toText(data.description)),
    category: toText(data.category),
    order: toNumber(data.order) ?? 99,
    starter: toNumber(data.starter),
    essentiel: toLines(data.essentiel),
    image: IMAGE_NAME.test(image) ? image : null,
    date: toDay(data.date),
    updated: toDay(data.updated),
    tag: typographie(toText(data.tag)) || null,
    intro: typographieHtml(intro),
    sections,
    text,
  };
};

const cache = new Map<Collection, Doc[]>();

const hasRoute = (collection: Collection, doc: Doc) => (collection === 'wiki' ? doc.slug.length > 0 : doc.slug.length === 1);

export const getDocs = (collection: Collection): Doc[] => {
  const cached = cache.get(collection);
  if (cached) return cached;
  const byHref = new Map<string, Doc>();
  for (const file of walk(path.join(ROOT, collection)).sort()) {
    const doc = loadDoc(collection, file);
    if (hasRoute(collection, doc) && !byHref.has(doc.href)) byHref.set(doc.href, doc);
  }
  const docs = [...byHref.values()].sort((a, b) =>
    collection === 'actualites' ? (b.date ?? '').localeCompare(a.date ?? '') : a.order - b.order || a.title.localeCompare(b.title),
  );
  cache.set(collection, docs);
  return docs;
};

export const getDoc = (collection: Collection, slug: string[]) =>
  getDocs(collection).find((doc) => doc.slug.join('/') === slug.join('/'));

export const WIKI_CATEGORIES = ['Règlement', 'Services publics', 'Légal', 'Illégal'] as const;

/** Vrai si l'image existe dans public/images (sinon on affiche un visuel Story V de remplacement). */
export const imageExists = (name: string | null) =>
  Boolean(name) && fs.existsSync(path.join(process.cwd(), 'public', 'images', name!));

export const formatDate = (iso: string | null) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';

/** Version légère d'une page pour la recherche côté navigateur. */
export const toEntry = (doc: Doc) => ({
  href: doc.href,
  title: doc.title,
  category: doc.category,
  description: doc.description,
  sectionTitles: doc.sections.map((section) => section.plainTitle),
  text: [...doc.essentiel, doc.text].join(' '),
});
