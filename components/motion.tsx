'use client';

import { motion, type HTMLMotionProps } from 'motion/react';

export const EASE = [0.22, 1, 0.36, 1] as const;

type RevealProps = HTMLMotionProps<'div'> & { delay?: number; y?: number };

/** Fait apparaître un bloc en douceur quand il entre à l'écran. */
export const Reveal = ({ delay = 0, y = 28, children, ...rest }: RevealProps) => (
  <motion.div
    initial={{ opacity: 0, y }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ duration: 0.8, delay, ease: EASE }}
    {...rest}
  >
    {children}
  </motion.div>
);

const container = { hidden: {}, show: { transition: { staggerChildren: 0.09 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } } };

export const Stagger = ({ children, ...rest }: HTMLMotionProps<'div'>) => (
  <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true, amount: 0.15 }} {...rest}>
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, ...rest }: HTMLMotionProps<'div'>) => (
  <motion.div variants={item} {...rest}>
    {children}
  </motion.div>
);

/** Carte qui se soulève au survol. */
export const LiftCard = ({ children, ...rest }: HTMLMotionProps<'div'>) => (
  <motion.div variants={item} whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 300, damping: 22 }} {...rest}>
    {children}
  </motion.div>
);
