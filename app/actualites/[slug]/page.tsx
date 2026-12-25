import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/components/Article';
import { getDoc, getDocs } from '@/lib/content';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => getDocs('actualites').map((doc) => ({ slug: doc.slug[0] }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = getDoc('actualites', [(await params).slug]);
  return doc ? { title: doc.title, description: doc.description } : {};
}

export default async function NewsArticle({ params }: Params) {
  const doc = getDoc('actualites', [(await params).slug]);
  if (!doc) notFound();
  return (
    <Article
      doc={doc}
      kicker={doc.tag ?? 'Annonce'}
      source="Actualité Story V"
      crumbs={[{ href: '/', label: 'Accueil' }, { href: '/actualites/', label: 'Actualités' }, { label: doc.card }]}
    />
  );
}
