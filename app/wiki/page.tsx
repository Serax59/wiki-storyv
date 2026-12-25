import type { Metadata } from 'next';
import { Accent, SectionHead } from '@/components/Blocks';
import { BannerGrid } from '@/components/Banner';
import { WikiHub } from '@/components/wiki/WikiHub';
import { getDocs, toEntry, WIKI_CATEGORIES } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Wiki',
  description: 'Règlement, services publics, légal et illégal : tout savoir sur Story V avant ta première connexion.',
};

const CATEGORY_IMAGES: Record<string, string> = {
  Règlement: 'regle-wiki-reglement.jpg',
  'Services publics': 'ville-services.jpg',
  Légal: 'ville-legal.jpg',
  Illégal: 'ville-illegal.jpg',
};

export default function WikiPage() {
  const docs = getDocs('wiki');
  const entries = docs.map(toEntry);
  const starters = docs
    .filter((d) => d.starter)
    .sort((a, b) => (a.starter ?? 0) - (b.starter ?? 0))
    .map(toEntry);
  const categories = WIKI_CATEGORIES.filter((c) => docs.some((d) => d.category === c));
  const navigation = categories.map((category) => {
    const pages = docs.filter((d) => d.category === category);
    const home = pages.find((d) => d.href === '/wiki/reglement/') ?? pages[0];
    return {
      href: home.href,
      label: category,
      kicker: `${pages.length} page${pages.length > 1 ? 's' : ''}`,
      image: CATEGORY_IMAGES[category] ?? home.image,
    };
  });

  return (
    <section className="sec sec--page">
      <div className="wrap">
        <SectionHead
          as="h1"
          kicker="Wiki officiel"
          title={
            <>
              Tout savoir sur <Accent>Story V</Accent>
            </>
          }
          text="Règlement, services publics, entreprises et illégal. À lire avant ta première connexion."
        />
        <BannerGrid title="Naviguer sur le wiki" items={navigation} />
        <WikiHub entries={entries} categories={[...categories]} starters={starters} />
      </div>
    </section>
  );
}
