import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import type { MetadataRoute } from 'next';
import { RAYONS } from '@/lib/boutique';
import { getDocs, type Collection } from '@/lib/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

const PAGES = 'app/(site)';
const COLLECTIONS: Collection[] = ['wiki', 'guides', 'actualites'];

const git = (...options: string[]) =>
  execFileSync('git', ['-c', 'core.quotepath=off', ...options], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 2 ** 26 });

const datesDesFichiers = () => {
  const dates = new Map<string, string>();
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() !== 'false') return dates;
    let date = '';
    for (const ligne of git('log', '--format=@%cI', '--name-only', '--', 'content', PAGES, 'app/(boutique)', 'lib/site.ts', 'lib/boutique.ts').split('\n')) {
      if (ligne.startsWith('@')) date = ligne.slice(1);
      else if (ligne && !dates.has(ligne)) dates.set(ligne, date);
    }
    return dates;
  } catch {
    return dates;
  }
};

const plusRecente = (dates: (string | null | undefined)[]) =>
  dates.filter((date) => date != null).sort((a, b) => Date.parse(b) - Date.parse(a))[0];

export default function sitemap(): MetadataRoute.Sitemap {
  const dates = datesDesFichiers();
  const articles = COLLECTIONS.flatMap((collection) =>
    getDocs(collection).map((doc) => {
      const fichier = `content/${[collection, ...doc.slug].join('/')}`;
      return { href: doc.href, date: doc.updated ?? dates.get(`${fichier}.md`) ?? dates.get(`${fichier}/index.md`) ?? doc.date };
    }),
  );
  const pages = readdirSync(PAGES, { recursive: true, encoding: 'utf8' })
    .map((chemin) => chemin.replaceAll('\\', '/'))
    .filter((chemin) => /(?:^|\/)page\.tsx$/.test(chemin) && !chemin.includes('[') && !chemin.startsWith('historique/'))
    .map((chemin) => {
      const href = `/${chemin.replace(/page\.tsx$/, '')}`;
      const sources = [`${PAGES}/${chemin}`, ...(href === '/faq/' ? ['lib/site.ts'] : [])].map((source) => dates.get(source));
      return { href, date: plusRecente([...sources, ...articles.filter((article) => article.href.startsWith(href)).map(({ date }) => date)]) };
    })
    .sort((a, b) => a.href.localeCompare(b.href));
  const boutique = ['', 'vip/', 'packs/', ...RAYONS.map(({ id }) => `${id}/`)].map((page) => {
    const source = RAYONS.some(({ id }) => page === `${id}/`) ? '[rayon]/' : page;
    return { href: `/boutique/${page}`, date: plusRecente([dates.get(`app/(boutique)/boutique/${source}page.tsx`), dates.get('lib/boutique.ts')]) };
  });
  return [...pages, ...boutique, ...articles].map(({ href, date }) => ({ url: `${SITE.url}${href}`, ...(date ? { lastModified: date } : {}) }));
}
