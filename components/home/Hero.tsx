'use client';

import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { SITE } from '@/lib/site';
import { EASE } from '../motion';

const line = { hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.15 } } };
const word = {
  hidden: { opacity: 0, y: '0.6em', filter: 'blur(8px)' },
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.8, ease: EASE } },
};

const Words = ({ text, accent = false }: { text: string; accent?: boolean }) => (
  <>
    {text.split(' ').map((w, i) => (
      <motion.span key={`${w}-${i}`} variants={word} className={`hero__word ${accent ? 'serif-accent' : ''}`}>
        {w}
      </motion.span>
    ))}
  </>
);

const TAGS = [
  { label: 'Accès gratuit' },
  { label: 'Économie équilibrée' },
  { label: 'Staff à l’écoute' },
];

export const Hero = ({ visual, band }: { visual: ReactNode; band: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.12, 1, 1.05]);
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '6%']);

  return (
    <section className="hero">
      <div className="hero__glow" aria-hidden="true" />
      <div className="skyline skyline--hero" aria-hidden="true" />
      <div className="wrap hero__inner">
        <motion.h1 className="hero__title" variants={line} initial="hidden" animate="show">
          <span className="hero__line">
            <Words text="Bienvenue à" /> <Words text="Los Santos." accent />
          </span>
          <span className="hero__line">
            <Words text="Écris ta" /> <Words text="Story." accent />
          </span>
        </motion.h1>
        <motion.p className="hero__lead" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7, duration: 0.8, ease: EASE }}>
          Story V est un serveur GTA RP français sur FiveM. Une ville vivante, une économie pensée pour durer : tout le monde part de zéro et ta place se gagne en jeu.
        </motion.p>
        <motion.ul className="hero__tags" initial="hidden" animate="show" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0.85 } } }}>
          {TAGS.map((tag) => (
            <motion.li key={tag.label} variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } }}>
              <span className="hero__dot" aria-hidden="true" /> {tag.label}
            </motion.li>
          ))}
        </motion.ul>
        <motion.div className="hero__cta" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.7, ease: EASE }}>
          <Link className="btn btn--accent btn--lg" href="/guides/installer-fivem/">
            Jouer maintenant
          </Link>
          <a className="btn btn--ghost-dark btn--lg" href={SITE.discord} target="_blank" rel="noreferrer">
            Rejoindre le Discord
          </a>
        </motion.div>
      </div>

      <motion.div
        ref={ref}
        className="wrap hero__media-wrap"
        initial={{ opacity: 0, y: 60 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 1.1, ease: EASE }}
      >
        <div className="hero__media">
          <motion.div className="hero__media-inner" style={{ scale, y }}>
            {visual}
          </motion.div>
          <div className="hero__media-shade" aria-hidden="true" />
          {band}
        </div>
      </motion.div>
    </section>
  );
};
