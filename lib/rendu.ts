import { Marked, type Renderer, type RendererObject, type TokenizerAndRendererExtension, type Tokens } from 'marked';
import { BASE_PATH } from './site';

const INSECABLE = '\u00a0';
const MASQUE = '\ue000';
const LIEN_INTERNE = /^(?:\/(?![/\\])|#)[^\s"<>\\;]*$/;
const LIEN_WEB = /^https:\/\/[^\s"<>\\]+$/i;
const LIEN_MAIL = /^mailto:[^\s"<>\\;]+$/i;
const IMAGE = /^\/images\/(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)*\.(?:png|jpe?g|webp|gif|avif)$/i;
const NOMS = /(?<![\p{L}\p{N}])(?:Story|GTA|Grand Theft Auto) V(?![\p{L}\p{N}])/giu;
const ACCENTUATION = /^<(?:(mark|b|i)|(strong) class="imp")>/;
const RENDUS = new Map([['mark', 'mark'], ['b', 'strong'], ['i', 'em'], ['strong', 'strong class="imp"']]);

export const echapper = (texte: string) =>
  texte
    .replace(/&(?!#?\w+;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const texteBrut = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/’/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

export const nomsInsecables = (texte: string) => texte.replace(NOMS, (nom) => nom.replaceAll(' ', INSECABLE));

export const typographie = (texte: string) =>
  nomsInsecables(texte)
    .replace(/(^|[\s(«])'(?=[\p{L}\p{N}])/gu, '$1‘')
    .replace(/'/g, '’')
    .replace(/(?<![ \u00a0\u202f])[ \u00a0\u202f]+(?=\ue000*[:;?!»])/g, INSECABLE)
    .replace(/(\d) (?=[\d\p{L}$%])/gu, `$1${INSECABLE}`)
    .replace(/([^\s\ue000]\ue000*)(?=»)/g, `$1${INSECABLE}`)
    .replace(/«[ \u00a0\u202f]*/g, `«${INSECABLE}`);

export const typographieHtml = (html: string) => {
  const masques: string[] = [];
  const texte = html
    .replaceAll(MASQUE, '')
    .replace(/<(pre|code)\b[\s\S]*?<\/\1>|<[^>]*>/g, (extrait) => {
      masques.push(extrait);
      return MASQUE;
    })
    .replace(/&#39;/g, "'");
  let rang = 0;
  return typographie(texte).replace(/\ue000/g, () => masques[rang++]!);
};

const accentuation: TokenizerAndRendererExtension = {
  name: 'accentuation',
  level: 'inline',
  tokenizer(source) {
    const ouverture = ACCENTUATION.exec(source);
    if (!ouverture) return undefined;
    const debut = ouverture[0].length;
    const balise = (ouverture[1] ?? ouverture[2])!;
    const fermeture = new RegExp(`</${balise}>(?<=(?<!\\\\)(?:\\\\\\\\)*</${balise}>)`, 'g');
    fermeture.lastIndex = debut + 1;
    const fin = fermeture.exec(source)?.index;
    if (!fin) return undefined;
    return { type: 'accentuation', raw: source.slice(0, fin + balise.length + 3), balise, tokens: this.lexer.inlineTokens(source.slice(debut, fin)) };
  },
  renderer(token) {
    const rendu = RENDUS.get(token.balise)!;
    return `<${rendu}>${this.parser.parseInline(token.tokens ?? [])}</${rendu.split(' ')[0]}>`;
  },
};

const html = ({ text, block }: Tokens.HTML | Tokens.Tag) => {
  if (/^<br ?\/?>$/.test(text.trim())) return '<br>';
  return block ? `<p>${echapper(text.trim())}</p>` : echapper(text);
};

function text(this: Renderer, token: Tokens.Text | Tokens.Escape) {
  return 'tokens' in token && token.tokens ? this.parser.parseInline(token.tokens) : echapper(token.text);
}

const icone = (trace: string) =>
  `<svg class="icone" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${trace}"/></svg>`;

const EXEMPLES: [RegExp, string, string][] = [
  [/^interdit\s*:?$/i, 'non', icone('M18 6 6 18M6 6l12 12')],
  [/^bien joué\s*:?$/i, 'oui', icone('M20 6 9 17l-5-5')],
];

const lireLigne = (ligne: Tokens.ListItem) => {
  const [premier, ...blocs] = ligne.tokens;
  const mots = premier && (premier.type === 'text' || premier.type === 'paragraph') ? (premier.tokens ?? []) : [];
  const debut = mots[0]?.type === 'strong' ? (mots[0] as Tokens.Strong) : undefined;
  const nom = debut && (/:\s*$/.test(debut.text) || /^\s*:/.test(mots[1]?.raw ?? '')) ? debut : undefined;
  return { nom, suite: nom ? mots.slice(1) : mots, blocs: mots.length ? blocs : ligne.tokens, exemple: nom && EXEMPLES.find(([mot]) => mot.test(nom.text.trim())) };
};

const NUMERO = /<a class="regle__numero"[^>]*>[^<]*<\/a>/g;
export const sansNumeros = (html: string) => html.replace(NUMERO, '');

const pourSite = (libelle: string, chapitre?: number): RendererObject => {
  let tableaux = 0;
  let regles = 0;
  return {
    html,
    text,
    list({ ordered, items }) {
      if (ordered) return false;
      const lignes = items.map(lireLigne);
      if (lignes.every(({ exemple }) => exemple)) {
        const rendues = lignes.map(({ nom, suite, blocs, exemple }) => `<li class="exemple exemple--${exemple![1]}">${exemple![2]}<div><strong>${this.parser.parseInline(nom!.tokens)}</strong> <span>${this.parser.parseInline(suite).trim()}</span>${this.parser.parse(blocs)}</div></li>`);
        return `<ul class="exemples">${rendues.join('')}</ul>`;
      }
      if (chapitre === undefined) return false;
      const rendues = lignes.map(({ nom, suite, blocs }) => {
        regles += 1;
        const numero = `${chapitre}.${regles}`;
        const [, lien = '', texte = ''] = /^(\s*:\s*)?([\s\S]*)$/.exec(this.parser.parseInline(suite))!;
        const titre = nom ? `<strong class="regle__nom">${this.parser.parseInline(nom.tokens)}</strong>${lien && '<span class="regle__lien"> : </span>'}` : '';
        return `<li class="regle" id="${numero}"><a class="regle__numero" href="#${numero}" aria-label="Règle ${numero}, copier le lien">${numero}</a>${titre}<div class="regle__texte">${texte}${this.parser.parse(blocs)}</div></li>`;
      });
      return `<ul class="regles">${rendues.join('')}</ul>`;
    },
    link({ href, tokens }) {
      const contenu = this.parser.parseInline(tokens);
      if (LIEN_INTERNE.test(href)) return `<a href="${href.startsWith('/') ? BASE_PATH : ''}${echapper(href)}">${contenu}</a>`;
      if (LIEN_MAIL.test(href)) return `<a href="${echapper(href)}">${contenu}</a>`;
      if (LIEN_WEB.test(href)) return `<a href="${echapper(href)}" target="_blank" rel="noopener noreferrer">${contenu}</a>`;
      return contenu;
    },
    image: ({ href, text }) => (IMAGE.test(href) ? `<img src="${BASE_PATH}${href}" alt="${echapper(text)}" loading="lazy" decoding="async">` : ''),
    table({ header, rows }) {
      tableaux += 1;
      const nom = echapper(`Tableau : ${libelle}${tableaux > 1 ? ` (${tableaux})` : ''}`);
      const titres = header.map((cellule) => `<th scope="col">${this.parser.parseInline(cellule.tokens)}</th>`).join('');
      const lignes = rows.map((ligne) => `<tr>${ligne.map((cellule) => `<td>${this.parser.parseInline(cellule.tokens)}</td>`).join('')}</tr>`).join('');
      return `<div class="table-wrap" role="region" aria-label="${typographie(nom)}" tabindex="0"><table><thead><tr>${titres}</tr></thead><tbody>${lignes}</tbody></table></div>`;
    },
  };
};

const pourEditeur: RendererObject = {
  html,
  text,
  link({ href, text, tokens }) {
    const contenu = this.parser.parseInline(tokens);
    if (LIEN_INTERNE.test(href)) return `<a href="${echapper(href)}">${contenu}</a>`;
    const adresseSeule = href === text || href === `mailto:${text}`;
    return !adresseSeule && (LIEN_MAIL.test(href) || LIEN_WEB.test(href)) ? `<a href="${echapper(href)}">${contenu}</a>` : contenu;
  },
  image: ({ href, text }) => (IMAGE.test(href) ? `<img src="${BASE_PATH}${href}" data-path="${href}" alt="${echapper(text)}">` : ''),
};

const creerMarked = (renderer: RendererObject) => new Marked({ gfm: true, extensions: [accentuation], renderer });

const rendre = (markdown: string, renderer: RendererObject) => {
  try {
    return creerMarked(renderer).parse(markdown, { async: false });
  } catch {
    return `<p>${echapper(markdown)}</p>`;
  }
};

export const rendreSite = (markdown: string, libelle: string, chapitre?: number) => rendre(markdown, pourSite(libelle, chapitre));
export const rendreEditeur = (markdown: string) => rendre(markdown, pourEditeur);
export const titreBrut = (markdown: string) => {
  try {
    return texteBrut(creerMarked(pourEditeur).parseInline(markdown, { async: false }).replace(/<[^>]+>/g, ''));
  } catch {
    return markdown;
  }
};
