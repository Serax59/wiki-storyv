import TurndownService from 'turndown';
import { gfm } from 'turndown-plugin-gfm';
import { rendreEditeur } from '@/lib/rendu';
import { BASE_PATH } from '@/lib/site';

export { rendreEditeur as markdownToHtml };

export type Frontmatter = {
  title?: string;
  card?: string;
  description?: string;
  category?: string;
  order?: number;
  starter?: number;
  image?: string;
  tag?: string;
  date?: string;
  updated?: string;
  essentiel?: string[];
};

const ADRESSE =
  /((?:https?|ftp):\/\/(?:[^\s<>"\\()]|\([^\s<>"\\()]*\))+(?<![.,;:!?'’”»…*~])|(?<![\w.+-])[\w.+-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}(?![\w-]))/i;
const BLOC = /^(?:P|UL|OL|LI|H[1-6R]|BLOCKQUOTE|PRE|TABLE|TD|TH|DIV|BODY|X-TURNDOWN)$/;

const finitLeBloc = (retour: Node) => {
  for (let noeud: Node | null = retour; noeud && !BLOC.test(noeud.nodeName); noeud = noeud.parentNode) {
    for (let suite = noeud.nextSibling; suite; suite = suite.nextSibling) {
      if (BLOC.test(suite.nodeName)) return true;
      if (suite.nodeName === 'IMG' || suite.textContent?.trim()) return false;
    }
  }
  return true;
};

const entourer = (avant: string, apres: string) => (content: string) =>
  content.replace(/(?:(?!\n\n)[\s\S])+/g, (bloc) => {
    const [, debut, coeur, fin] = /^(\s*)([\s\S]*?)(\s*)$/.exec(bloc)!;
    return coeur && coeur !== '---' ? `${debut}${avant}${coeur}${apres}${fin}` : bloc;
  });

const SIGNES = new Map([
  ['\ue001', ['**', '<b>']],
  ['\ue002', ['**', '</b>']],
  ['\ue003', ['*', '<i>']],
  ['\ue004', ['*', '</i>']],
]);

const accentuer = (balises: string, debut: string, fin: string) => (content: string, node: Node) =>
  node.parentElement?.closest(`code, ${balises}`) ? content : entourer(debut, fin)(content);

const poserSignes = (lignes: string) => {
  const [etoiles, html] = [0, 1].map((forme) => lignes.replace(/[\ue001-\ue004]/g, (signe) => SIGNES.get(signe)![forme]!)) as [string, string];
  return rendreEditeur(etoiles.trim()) === rendreEditeur(html.trim()) ? etoiles : html;
};

const AVANT_LIEN = '\ue005';
const LIEN_AUTO = /<([^\s<>]+[:@][^\s<>]+)>/g;
const RETOURS_EN_FIN = /(?<!<br>)((?:<br>)+)((?:<\/(?:a|b|em|i|mark|span|strong)>)+)/g;

const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', emDelimiter: '*', hr: '---', codeBlockStyle: 'fenced' });
turndown.use(gfm);

const echapperTexte = turndown.escape;
const neutraliser = (texte: string) =>
  texte
    .split(/(~|www\.|<(?=[a-z/!?]))/i)
    .map((morceau, rang) => (rang % 2 ? morceau.replace(/.$/, '\\$&') : echapperTexte(morceau)))
    .join('');
turndown.escape = (texte) =>
  texte
    .split(ADRESSE)
    .map((morceau, rang) => (rang % 2 ? `<${morceau}>` : neutraliser(morceau)))
    .join('');

turndown.addRule('lien', {
  filter: (node) => node.nodeName === 'A' && Boolean(node.getAttribute('href')),
  replacement: (content, node) => {
    const libelle = content.replace(LIEN_AUTO, (_lien, adresse: string) => neutraliser(adresse));
    return `${AVANT_LIEN}[${libelle}](${(node as Element).getAttribute('href')!.replace(/[<>()]/g, '\\$&')})`;
  },
});
turndown.addRule('gras', { filter: ['strong', 'b'], replacement: accentuer('strong:not(.imp), b', '\ue001', '\ue002') });
turndown.addRule('italique', { filter: ['em', 'i'], replacement: accentuer('em, i', '\ue003', '\ue004') });
turndown.addRule('surligner', { filter: 'mark', replacement: entourer('<mark>', '</mark>') });
turndown.addRule('important', {
  filter: (node) => node.nodeName === 'STRONG' && node.classList.contains('imp'),
  replacement: entourer('<strong class="imp">', '</strong>'),
});
turndown.addRule('retour', {
  filter: 'br',
  replacement: (_content, node) => {
    if (finitLeBloc(node)) return '';
    if ((node as Element).closest('h1, h2, h3, h4, h5, h6')) return ' ';
    return node.nextSibling?.nodeName === 'BR' || node.previousSibling?.nodeName === 'BR' ? '<br>' : '  \n';
  },
});
turndown.addRule('cellule', {
  filter: ['th', 'td'],
  replacement: (content, node) => {
    const texte = content.trim().replace(/\s*\n\s*/g, '<br>').replaceAll('|', '\\|');
    return `${(node as HTMLElement).previousElementSibling ? '' : '|'} ${texte} |`;
  },
});
turndown.addRule('image', {
  filter: 'img',
  replacement: (_content, node) => {
    const img = node as HTMLImageElement;
    const src = img.getAttribute('data-path') || img.getAttribute('src')?.replace(BASE_PATH, '') || '';
    return src ? `![${(img.getAttribute('alt') ?? '').replace(/[[\]\\\s]+/g, ' ')}](${src})` : '';
  },
});
turndown.addRule('titre', {
  filter: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'],
  replacement: (content, node) => {
    const signes = '#'.repeat(Math.max(2, Number(node.nodeName[1])));
    return `\n\n${/^\s*(?:\n|$)/.test(content) ? content : `${signes} ${content}`}\n\n`;
  },
});

export const htmlToMarkdown = (html: string) =>
  turndown
    .turndown(html.replace(RETOURS_EN_FIN, '$2$1'))
    .replace(/\u00a0/g, ' ')
    .replace(/\ue002\ue001|\ue004\ue003/g, '')
    .replaceAll(`!${AVANT_LIEN}`, '\\!')
    .replaceAll(AVANT_LIEN, '')
    .replace(/^(?:.*  \n)*.*[\ue001-\ue004].*$/gm, poserSignes)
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
    .slice(0, 60)
    .replace(/^-|-$/g, '');

export const cheminNouvellePage = (titre: string, categorie: string) =>
  `content/wiki/${categorie === 'Règlement' ? 'reglement/' : ''}${slugify(titre) || 'nouvelle-page'}.md`;

/** Chemin du fichier → adresse de la page sur le site (sans basePath). */
export const pageHref = (path: string) => {
  const slug = path.replace(/^content\/wiki\//, '').replace(/\.md$/, '').replace(/\/index$/, '').replace(/^index$/, '');
  return `/wiki/${slug ? `${slug}/` : ''}`;
};
