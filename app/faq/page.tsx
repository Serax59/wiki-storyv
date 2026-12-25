import type { Metadata } from 'next';
import { Accent, SectionHead } from '@/components/Blocks';
import { Faq } from '@/components/Faq';
import { Reveal } from '@/components/motion';
import { FAQ } from '@/lib/site';

export const metadata: Metadata = { title: 'FAQ', description: 'Gratuit, whitelist, ouverture, groupes illégaux, staff : les réponses aux questions sur Story V.' };

export default function FaqPage() {
  return (
    <section className="sec sec--page">
      <div className="wrap faq-layout">
        <SectionHead
          as="h1"
          kicker="FAQ"
          title={
            <>
              Les réponses à <Accent>tes questions.</Accent>
            </>
          }
          text="Une autre question ? Ouvre un ticket sur le Discord ou tape /wiki."
        />
        <Reveal delay={0.1}>
          <Faq items={FAQ} />
        </Reveal>
      </div>
    </section>
  );
}
