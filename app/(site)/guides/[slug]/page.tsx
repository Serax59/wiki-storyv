import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/components/Article';
import { getDoc, getDocs } from '@/lib/content';
import { DonneesStructurees, filAriane, metaDoc } from '@/lib/seo';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export const generateStaticParams = () => getDocs('guides').map((doc) => ({ slug: doc.slug[0] }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = getDoc('guides', [(await params).slug]);
  return doc ? metaDoc(doc) : {};
}

export default async function PageGuide({ params }: Params) {
  const doc = getDoc('guides', [(await params).slug]);
  if (!doc) notFound();
  const fil = [{ href: '/', label: 'Accueil' }, { href: '/guides/', label: 'Guides' }, { label: doc.card }];
  return (
    <>
      <DonneesStructurees donnees={[filAriane(fil, doc.href)]} />
      <Article doc={doc} fil={fil} aussi={getDocs('guides').filter((d) => d !== doc).slice(0, 3)} />
    </>
  );
}
