import type { Metadata } from 'next';
import { Accent, PostGrid, SectionHead } from '@/components/Blocks';
import { getDocs } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Guides GTA RP et FiveM',
  description: 'Installer FiveM, relier Discord, vider le cache, comprendre le RP : les guides pour bien démarrer sur Story V.',
};

export default function GuidesPage() {
  return (
    <section className="sec sec--page">
      <div className="wrap">
        <SectionHead
          as="h1"
          kicker="Guides"
          title={
            <>
              Guides GTA RP <Accent>et FiveM</Accent>
            </>
          }
          text="Installer FiveM, régler un bug, comprendre le RP : tout pour bien démarrer."
        />
        <PostGrid docs={getDocs('guides')} kind="guide" />
      </div>
    </section>
  );
}
