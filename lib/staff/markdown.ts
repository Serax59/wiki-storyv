import { dump, load } from 'js-yaml';
import { Marked } from 'marked';
import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { BASE_PATH } from '@/lib/site';

export type Frontmatter = Record<string, unknown> & {
  title?: string;
  description?: string;
  category?: string;
  essentiel?: string[];
};

export const splitPage = (text: string): { data: Frontmatter; body: string } => {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: text };
  const data = (load(match[1]!) ?? {}) as Frontmatter;
  return { data, body: match[2]!.trim() };
};

export const joinPage = (data: Frontmatter, body: string) => {
  const clean = Object.fromEntries(Object.entries(data).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0)));
  return `---\n${dump(clean, { lineWidth: -1 }).trim()}\n---\n\n${body.trim()}\n`;
};

const marked = new Marked({
  gfm: true,
  renderer: {
    image({ href, text }) {
      const src = href.startsWith('/') ? `${BASE_PATH}${href}` : href;
      return `<img src="${src}" data-path="${href}" alt="${text}">`;
    },
  },
});

export const markdownToHtml = (body: string) => marked.parse(body, { async: false });

const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', emDelimiter: '*', hr: '---', codeBlockStyle: 'fenced' });
turndown.use(gfm);
turndown.addRule('surligner', { filter: 'mark', replacement: (content) => (content.trim() ? `<mark>${content}</mark>` : '') });
turndown.addRule('important', {
  filter: (node) => node.nodeName === 'STRONG' && node.classList.contains('imp'),
  replacement: (content) => (content.trim() ? `<strong class="imp">${content}</strong>` : ''),
});
turndown.addRule('image', {
  filter: 'img',
  replacement: (_content, node) => {
    const img = node as HTMLImageElement;
    const src = img.dataset.path || img.getAttribute('src')?.replace(BASE_PATH, '') || '';
    return src ? `![${img.alt ?? ''}](${src})` : '';
  },
});
turndown.addRule('titreH1', { filter: 'h1', replacement: (content) => `\n\n## ${content}\n\n` });

export const htmlToMarkdown = (html: string) =>
  turndown
    .turndown(html)
    .replace(/^(\s*)-   /gm, '$1- ')
    .replace(/^(\s*\d+\.)  /gm, '$1 ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

export const slugify = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);

/** Chemin du fichier → adresse de la page sur le site (sans basePath). */
export const pageHref = (path: string) => {
  const slug = path.replace(/^content\/wiki\//, '').replace(/\.md$/, '').replace(/\/index$/, '').replace(/^index$/, '');
  return `/wiki/${slug ? `${slug}/` : ''}`;
};
