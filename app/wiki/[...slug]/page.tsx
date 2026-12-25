import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/components/Article';
import { BannerGrid } from '@/components/Banner';
import { getDoc, getDocs } from '@/lib/content';

type Params = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export const generateStaticParams = () => getDocs('wiki').map((doc) => ({ slug: doc.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = getDoc('wiki', (await params).slug);
  return doc ? { title: doc.title, description: doc.description } : {};
}

export default async function WikiArticle({ params }: Params) {
  const { slug } = await params;
  const doc = getDoc('wiki', slug);
  if (!doc) notFound();
  const related = getDocs('wiki')
    .filter((d) => d.category === doc.category && d.href !== doc.href)
    .slice(0, 3);
  const isReglementHome = slug.length === 1 && slug[0] === 'reglement';
  const rulePages = isReglementHome
    ? getDocs('wiki')
        .filter((d) => d.category === 'Règlement' && d.href !== doc.href)
        .map((d) => ({ href: d.href, label: d.card, image: d.image, text: d.description }))
    : [];
  return (
    <Article
      extra={rulePages.length > 0 ? <BannerGrid title="Choisis un chapitre" items={rulePages} /> : undefined}
      doc={doc}
      kicker={doc.category}
      source="Wiki officiel Story V"
      crumbs={[{ href: '/', label: 'Accueil' }, { href: '/wiki/', label: 'Wiki' }, { label: doc.title }]}
      related={related}
    />
  );
}
