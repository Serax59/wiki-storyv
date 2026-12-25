import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/components/Article';
import { getDoc, getDocs } from '@/lib/content';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => getDocs('guides').map((doc) => ({ slug: doc.slug[0] }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = getDoc('guides', [(await params).slug]);
  return doc ? { title: doc.title, description: doc.description } : {};
}

export default async function GuidePage({ params }: Params) {
  const doc = getDoc('guides', [(await params).slug]);
  if (!doc) notFound();
  const related = getDocs('guides').filter((d) => d.href !== doc.href).slice(0, 3);
  return (
    <Article
      doc={doc}
      kicker={doc.category}
      source="Guide Story V"
      crumbs={[{ href: '/', label: 'Accueil' }, { href: '/guides/', label: 'Guides' }, { label: doc.card }]}
      related={related}
    />
  );
}
