'use client';

import { MotionConfig } from 'motion/react';

/** Coupe les animations pour les personnes qui ont demandé moins de mouvement dans leur système. */
export const MotionProvider = ({ children }: { children: React.ReactNode }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;
