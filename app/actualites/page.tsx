import type { Metadata } from 'next';
import { Accent, PostGrid, SectionHead } from '@/components/Blocks';
import { getDocs } from '@/lib/content';

export const metadata: Metadata = { title: 'Actualités', description: 'Annonces, nouveautés et mises à jour du serveur Story V.' };

export default function NewsPage() {
  return (
    <section className="sec sec--page">
      <div className="wrap">
        <SectionHead
          as="h1"
          kicker="Actualités"
          title={
            <>
              Nos <Accent>articles</Accent>
            </>
          }
          text="Annonces, nouveautés et mises à jour du serveur."
        />
        <PostGrid docs={getDocs('actualites')} kind="news" />
      </div>
    </section>
  );
}
