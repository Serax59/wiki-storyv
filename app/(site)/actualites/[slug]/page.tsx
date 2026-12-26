import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/components/Article';
import { getDoc, getDocs } from '@/lib/content';
import { articleDe, DonneesStructurees, filAriane, metaDoc } from '@/lib/seo';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => getDocs('actualites').map((doc) => ({ slug: doc.slug[0] }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = getDoc('actualites', [(await params).slug]);
  return doc ? metaDoc(doc) : {};
}

export default async function PageActualite({ params }: Params) {
  const doc = getDoc('actualites', [(await params).slug]);
  if (!doc) notFound();
  const fil = [{ href: '/', label: 'Accueil' }, { href: '/actualites/', label: 'Actualités' }, { label: doc.card }];
  return (
    <>
      <DonneesStructurees donnees={[filAriane(fil, doc.href), articleDe(doc)]} />
      <Article doc={doc} fil={fil} aussi={getDocs('actualites').filter((d) => d !== doc).slice(0, 3)} />
    </>
  );
}
