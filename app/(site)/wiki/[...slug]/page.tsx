import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/components/Article';
import { getDoc, getDocs } from '@/lib/content';
import { DonneesStructurees, filAriane, metaDoc } from '@/lib/seo';

type Params = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export const generateStaticParams = () => getDocs('wiki').map((doc) => ({ slug: doc.slug }));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const doc = getDoc('wiki', (await params).slug);
  return doc ? metaDoc(doc) : {};
}

export default async function PageWiki({ params }: Params) {
  const { slug } = await params;
  const doc = getDoc('wiki', slug);
  if (!doc) notFound();
  const pages = getDocs('wiki');
  const chapitres = pages.filter((d) => d.category === 'Règlement');
  const rang = chapitres.indexOf(doc);
  const suivant = rang < 0 ? undefined : chapitres[rang + 1];
  const mondes = pages.filter((d) => d.category !== 'Règlement' && d !== doc);
  const fil = [
    { href: '/', label: 'Accueil' },
    { href: '/wiki/', label: 'Wiki' },
    ...(slug.length > 1 ? [{ href: '/wiki/reglement/', label: 'Règlement' }] : []),
    { label: doc.card },
  ];
  return (
    <>
      <DonneesStructurees donnees={[filAriane(fil, doc.href)]} />
      <Article doc={doc} fil={fil} precedent={chapitres[rang - 1]} suivant={suivant} aussi={suivant ? [] : mondes} />
    </>
  );
}
