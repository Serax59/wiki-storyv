'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';

const PARTS: { text: string; accent?: boolean }[] = [
  { text: 'Un serveur GTA RP' },
  { text: 'français', accent: true },
  { text: 'où tout le monde part de' },
  { text: 'zéro,', accent: true },
  { text: 'avec une économie' },
  { text: 'équilibrée,', accent: true },
  { text: 'un staff' },
  { text: 'à l’écoute', accent: true },
  { text: 'et un RP exigeant, mais ouvert aux débutants.' },
];

const WORDS = PARTS.flatMap((part) => part.text.split(' ').map((w) => ({ w, accent: part.accent })));

const Word = ({ children, progress, range, accent }: { children: string; progress: MotionValue<number>; range: [number, number]; accent?: boolean }) => {
  const opacity = useTransform(progress, range, [0.15, 1]);
  return (
    <motion.span style={{ opacity }} className={accent ? 'serif-accent' : undefined}>
      {children}{' '}
    </motion.span>
  );
};

/** Phrase qui s'allume mot par mot au défilement. */
export const Manifesto = () => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  return (
    <section className="sec sec--line">
      <div className="wrap manifesto">
        <p className="kicker">Le serveur</p>
        <p ref={ref} className="manifesto__text">
          {WORDS.map(({ w, accent }, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / WORDS.length, (i + 1) / WORDS.length]} accent={accent}>
              {w}
            </Word>
          ))}
        </p>
      </div>
    </section>
  );
};
