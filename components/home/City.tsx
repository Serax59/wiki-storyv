'use client';

import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { EASE } from '../motion';

export type CityCard = {
  tone: 'green' | 'dark' | 'light';
  icon: string;
  label: string;
  title: [string, string];
  text: string;
  href: string;
  cta: string;
  visual: ReactNode;
};

const Card = ({ card, index, total }: { card: CityCard; index: number; total: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1 - (total - index) * 0.035]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);

  return (
    <div ref={ref} className="city__slot" style={{ top: `calc(96px + ${index * 22}px)` }}>
      <motion.article
        className={`city-card city-card--${card.tone}`}
        style={{ scale }}
        initial={{ opacity: 0, y: 80 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        <div className="city-card__body">
          <p className="chip">
            <span className="chip__icon" aria-hidden="true">{card.icon}</span>
            {card.label}
          </p>
          <h3>
            {card.title[0]}
            <br />
            {card.title[1]}
          </h3>
          <p>{card.text}</p>
          <Link href={card.href} className="btn btn--card">
            {card.cta} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="city-card__media">
          <motion.div style={{ scale: imgScale }} className="city-card__media-inner">
            {card.visual}
          </motion.div>
        </div>
      </motion.article>
    </div>
  );
};

/** Les trois cartes « La ville » qui s'empilent au défilement. */
export const City = ({ cards }: { cards: CityCard[] }) => (
  <div className="city">
    {cards.map((card, i) => (
      <Card key={card.label} card={card} index={i} total={cards.length} />
    ))}
  </div>
);
