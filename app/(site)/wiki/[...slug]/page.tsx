import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Article } from '@/components/Article';
import { Chapitres } from '@/components/wiki/Chapitres';
import { CopierRegle } from '@/components/wiki/CopierRegle';
import { EnBref } from '@/components/wiki/EnBref';
import { GarderPlace } from '@/components/wiki/GarderPlace';
import { getDoc, getDocs } from '@/lib/content';
import { DonneesStructurees, filAriane, metaDoc } from '@/lib/seo';
import { getVolets } from '@/lib/volets';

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
  const pages = getVolets().flatMap((volet) => volet.pages);
  const rang = pages.indexOf(doc);
  const fil = [
    { href: '/', label: 'Accueil' },
    { href: '/wiki/', label: 'Wiki' },
    ...(slug.length > 1 ? [{ href: '/wiki/reglement/', label: 'Règlement' }] : []),
    { label: doc.card },
  ];
  return (
    <>
      <DonneesStructurees donnees={[filAriane(fil, doc.href)]} />
      <Article
        doc={doc}
        fil={fil}
        precedent={pages[rang - 1]}
        suivant={pages[rang + 1]}
        annexe={doc.href === '/wiki/reglement/' ? { id: 'en-bref', title: 'Le règlement en 3 minutes', contenu: <EnBref /> } : undefined}
        plan={<Chapitres page={doc} />}
      />
      <CopierRegle />
      <GarderPlace />
    </>
  );
}
