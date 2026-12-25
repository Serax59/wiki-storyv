'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE } from '@/lib/site';

const pad = (n: number) => String(Math.max(0, n)).padStart(2, '0');

const remaining = (target: number) => {
  const diff = Math.max(0, target - Date.now());
  return {
    Jours: Math.floor(diff / 86_400_000),
    Heures: Math.floor(diff / 3_600_000) % 24,
    Minutes: Math.floor(diff / 60_000) % 60,
    Secondes: Math.floor(diff / 1000) % 60,
  };
};

const Digit = ({ value, label }: { value: string; label: string }) => (
  <div className="countdown__cell">
    <div className="countdown__value" aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={value} initial={{ y: '-100%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '100%', opacity: 0 }} transition={{ duration: 0.35 }}>
          {value}
        </motion.span>
      </AnimatePresence>
    </div>
    <span className="countdown__label">{label}</span>
  </div>
);

/** Bandeau « Ouverture prochaine » : compte à rebours si SITE.openingDate est rempli. */
export const Opening = () => {
  const target = SITE.openingDate ? new Date(SITE.openingDate).getTime() : null;
  const [time, setTime] = useState<ReturnType<typeof remaining> | null>(null);

  useEffect(() => {
    if (!target) return;
    setTime(remaining(target));
    const id = setInterval(() => setTime(remaining(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  return (
    <motion.div
      className="opening"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.8 }}
    >
      <div className="opening__text">
        <p className="opening__title">
          <span className="pulse" aria-hidden="true" /> Ouverture prochaine
        </p>
        <p className="opening__sub">{target ? 'Rendez-vous en ville.' : 'La date sera révélée sur le Discord.'}</p>
      </div>
      <div className="countdown" role="timer" aria-label={time ? `${time.Jours} jours ${time.Heures} heures ${time.Minutes} minutes` : 'Date à venir'}>
        {(['Jours', 'Heures', 'Minutes', 'Secondes'] as const).map((label) => (
          <Digit key={label} label={label} value={time ? pad(time[label]) : '--'} />
        ))}
      </div>
      <a className="btn btn--light btn--sm" href={SITE.discord} target="_blank" rel="noreferrer">
        Être prévenu
      </a>
    </motion.div>
  );
};
