import Link from 'next/link';
import { Hero } from '@/components/home/Hero';
import { Opening } from '@/components/home/Opening';
import { Manifesto } from '@/components/home/Manifesto';
import { City, type CityCard } from '@/components/home/City';
import { Join } from '@/components/home/Join';
import { Faq } from '@/components/Faq';
import { Accent, FinalCta, PostGrid, SectionHead } from '@/components/Blocks';
import { Reveal } from '@/components/motion';
import { Visual } from '@/components/Visual';
import { getDocs } from '@/lib/content';
import { FAQ } from '@/lib/site';

export default function Home() {
  const news = getDocs('actualites').slice(0, 3);
  const guides = getDocs('guides').slice(0, 3);

  const cards: CityCard[] = [
    {
      tone: 'green',
      icon: 'L',
      label: 'Légal',
      title: ['Monte ton business.', 'Fais tourner la ville.'],
      text: 'Entreprises, immobilier, transport, commerce : un vrai métier, des clients, des concurrents et une économie qui récompense le travail.',
      href: '/wiki/legal/',
      cta: 'Découvrir le légal',
      visual: <Visual name="ville-legal.jpg" alt="Un garage de Los Santos" />,
    },
    {
      tone: 'dark',
      icon: 'I',
      label: 'Illégal',
      title: ['Construis ton réseau.', 'Reste discret.'],
      text: 'Les groupes se créent sur dossier, partent de zéro et se font un nom par le RP. Pas de starter, pas de raccourci.',
      href: '/wiki/illegal/',
      cta: 'Découvrir l’illégal',
      visual: <Visual name="ville-illegal.jpg" alt="Un groupe dans une planque" />,
    },
    {
      tone: 'light',
      icon: 'S',
      label: 'Services publics',
      title: ['Protège, soigne,', 'gouverne.'],
      text: 'Police, EMS, gouvernement et Weazel News tiennent la ville debout. Des carrières encadrées, avec des procédures et des responsabilités.',
      href: '/wiki/services-publics/',
      cta: 'Découvrir les services',
      visual: <Visual name="ville-services.jpg" alt="Une patrouille de police de nuit" />,
    },
  ];

  return (
    <>
      <Hero visual={<Visual name="hero.jpg" alt="Story V, Los Santos de nuit" priority className="visual--cover" />} band={<Opening />} />

      <Manifesto />

      <section className="sec">
        <div className="wrap">
          <SectionHead
            kicker="La ville"
            title={
              <>
                Trois façons de <Accent>faire ta place.</Accent>
              </>
            }
            text="Métiers légaux, groupes illégaux ou services publics : chacun évolue en jeu, sans casser l’immersion."
          />
          <City cards={cards} />
        </div>
      </section>

      <section className="sec sec--line">
        <div className="wrap">
          <SectionHead
            kicker="Rejoindre"
            title={
              <>
                Trois étapes
                <br />
                pour <Accent>commencer.</Accent>
              </>
            }
            text="Tu veux rejoindre Story V ? Voici comment faire."
          />
          <Join />
        </div>
      </section>

      <section className="sec sec--line">
        <div className="wrap">
          <SectionHead
            kicker="Actualités"
            title={
              <>
                Les dernières <Accent>nouvelles.</Accent>
              </>
            }
            action={
              <Link className="btn btn--outline btn--sm" href="/actualites/">
                Tous les articles
              </Link>
            }
          />
          <PostGrid docs={news} kind="news" />
        </div>
      </section>

      <section className="sec sec--line">
        <div className="wrap">
          <SectionHead
            kicker="Guides"
            title={
              <>
                Bien <Accent>démarrer.</Accent>
              </>
            }
            text="Installer FiveM, régler un bug, comprendre le RP."
            action={
              <Link className="btn btn--outline btn--sm" href="/guides/">
                Tous les guides
              </Link>
            }
          />
          <PostGrid docs={guides} kind="guide" />
        </div>
      </section>

      <section className="sec sec--line">
        <div className="wrap faq-layout">
          <Reveal>
            <p className="kicker">FAQ</p>
            <h2 className="sec-title">
              Les réponses
              <br />à <Accent>tes questions.</Accent>
            </h2>
            <p className="sec-text">Tout ce qu’il faut savoir avant ta première connexion. Une autre question ? Ouvre un ticket sur le Discord.</p>
          </Reveal>
          <Reveal delay={0.1}>
            <Faq items={FAQ.slice(0, 5)} />
          </Reveal>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
