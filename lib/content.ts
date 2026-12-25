import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { Marked } from 'marked';
import { BASE_PATH } from './site';

const ROOT = path.join(process.cwd(), 'content');

export type Section = { id: string; title: string; html: string; text: string };

export type Doc = {
  slug: string[];
  href: string;
  title: string;
  card: string;
  description: string;
  category: string;
  order: number;
  starter: number | null;
  essentiel: string[];
  image: string | null;
  date: string | null;
  tag: string | null;
  intro: string;
  sections: Section[];
  readMinutes: number;
  text: string;
};

export type Collection = 'wiki' | 'guides' | 'actualites';

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const stripTags = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();

const marked = new Marked({
  gfm: true,
  renderer: {
    link({ href, text }) {
      const internal = href.startsWith('/');
      const url = internal ? `${BASE_PATH}${href}` : href;
      const extra = internal ? '' : ' target="_blank" rel="noreferrer"';
      return `<a href="${url}"${extra}>${text}</a>`;
    },
    image({ href, text }) {
      const src = href.startsWith('/') ? `${BASE_PATH}${href}` : href;
      return `<img src="${src}" alt="${text}" loading="lazy" decoding="async">`;
    },
    table(token) {
      const head = token.header.map((cell) => `<th scope="col">${this.parser.parseInline(cell.tokens)}</th>`).join('');
      const rows = token.rows
        .map((row) => `<tr>${row.map((cell) => `<td>${this.parser.parseInline(cell.tokens)}</td>`).join('')}</tr>`)
        .join('');
      return `<div class="table-wrap"><table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
  },
});

const splitSections = (body: string) => {
  const parts = body.split(/^## +(.+)$/m);
  const intro = parts[0]!.trim();
  const sections: Section[] = [];
  for (let i = 1; i < parts.length; i += 2) {
    const title = parts[i]!.trim();
    const html = marked.parse(parts[i + 1]!.trim(), { async: false });
    sections.push({ id: slugify(title), title, html, text: stripTags(html) });
  }
  return { intro: intro ? marked.parse(intro, { async: false }) : '', sections };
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
  const { data, content } = matter(fs.readFileSync(file, 'utf8'));
  const { intro, sections } = splitSections(content);
  const text = [stripTags(intro), ...sections.map((s) => `${s.title}. ${s.text}`)].join(' ').trim();
  const words = text.split(/\s+/).length;
  const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : (data.date ?? null);
  return {
    slug,
    href: `/${collection}/${slug.length ? `${slug.join('/')}/` : ''}`,
    title: data.title,
    card: data.card ?? data.title,
    description: data.description ?? '',
    category: data.category ?? '',
    order: data.order ?? 99,
    starter: data.starter ?? null,
    essentiel: data.essentiel ?? [],
    image: data.image ?? null,
    date,
    tag: data.tag ?? null,
    intro,
    sections,
    readMinutes: Math.max(1, Math.round(words / 200)),
    text,
  };
};

const cache = new Map<Collection, Doc[]>();

export const getDocs = (collection: Collection): Doc[] => {
  const cached = cache.get(collection);
  if (cached) return cached;
  const docs = walk(path.join(ROOT, collection))
    .map((file) => loadDoc(collection, file))
    .sort((a, b) =>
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
  sections: doc.sections.length,
  readMinutes: doc.readMinutes,
  text: doc.text,
});
