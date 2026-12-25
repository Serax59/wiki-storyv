import type { Metadata } from 'next';
import { Accent, FinalCta, SectionHead } from '@/components/Blocks';
import { LiftCard, Reveal, Stagger } from '@/components/motion';
import { SITE } from '@/lib/site';

export const metadata: Metadata = { title: 'Recrutements', description: 'Le staff Story V recrute : qui on cherche et comment postuler.' };

const JOBS = [
  { icon: 'SV', title: 'Staff Story V', text: 'Rejoindre l’équipe qui fait vivre le serveur : accueil des joueurs, suivi des tickets et respect du règlement.', state: 'Ouvert' },
];

export default function RecruitPage() {
  return (
    <>
      <section className="sec sec--page">
        <div className="wrap">
          <SectionHead
            as="h1"
            kicker="Recrutements"
            title={
              <>
                Story V <Accent>recrute.</Accent>
              </>
            }
            text="Tu veux t’investir dans la ville ? Le staff recrute : voici la marche à suivre."
          />
          <Stagger className="jobs">
            {JOBS.map((job) => (
              <LiftCard key={job.title} className="job">
                <span className="job__icon" aria-hidden="true">{job.icon}</span>
                <div>
                  <h2>{job.title}</h2>
                  <p>{job.text}</p>
                </div>
                <span className={`state ${job.state === 'Ouvert' ? 'state--open' : ''}`}>{job.state}</span>
              </LiftCard>
            ))}
          </Stagger>
          <Reveal className="how">
            <h2 className="sec-title sec-title--sm">
              Comment <Accent>postuler ?</Accent>
            </h2>
            <ol>
              <li>Rejoins le Discord et lis le règlement en entier.</li>
              <li>Va dans <b>📝│candidatures</b> et remplis la candidature staff.</li>
              <li>Réponds aux questions : on cherche des personnes actives, matures et qui connaissent le RP.</li>
            </ol>
            <a className="btn btn--accent" href={SITE.discord} target="_blank" rel="noreferrer">
              Postuler sur le Discord
            </a>
          </Reveal>
        </div>
      </section>
      <FinalCta />
    </>
  );
}
