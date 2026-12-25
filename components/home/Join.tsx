'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SITE } from '@/lib/site';
import { EASE } from '../motion';

type Step = { title: string; text: string; link?: { href: string; label: string; external?: boolean } };

const PATHS: Record<'Joueur' | 'Groupe', Step[]> = {
  Joueur: [
    { title: 'Rejoindre le Discord', text: 'Tout se passe là-bas : annonces, règlement, tickets et candidatures.', link: { href: SITE.discord, label: 'discord.gg/storyv', external: true } },
    { title: 'Lire le règlement', text: 'Quelques minutes pour connaître les règles de la ville avant ta première connexion.', link: { href: '/wiki/reglement/', label: 'Lire le règlement' } },
    { title: 'Rejoindre le serveur', text: 'Installe FiveM, relie ton Discord et cherche Story V dans la liste des serveurs.', link: { href: '/guides/installer-fivem/', label: 'Installer FiveM' } },
  ],
  Groupe: [
    { title: 'Monter ton projet', text: 'Une histoire, au moins 4 membres et un territoire visé. Pas de groupe tout fait.' },
    { title: 'Ouvrir un ticket Illégal', text: 'Dépose ton dossier sur le Discord : le staff étudie chaque demande.', link: { href: '/wiki/illegal/', label: 'Voir l’illégal' } },
    { title: 'Faire tes preuves', text: 'Une fois validé, ton groupe part de zéro et se fait un nom par le RP.' },
  ],
};

export const Join = () => {
  const [tab, setTab] = useState<keyof typeof PATHS>('Joueur');
  return (
    <>
      <div className="join__head-actions">
        <div className="tabs" role="tablist" aria-label="Type de parcours">
          {(Object.keys(PATHS) as (keyof typeof PATHS)[]).map((key) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} className="tabs__btn" onClick={() => setTab(key)}>
              {tab === key && <motion.span layoutId="join-tab" className="tabs__pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
              <span>{key}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="steps" role="tabpanel">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} className="steps__grid" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.35, ease: EASE }}>
            {PATHS[tab].map((step, i) => (
              <motion.div key={step.title} className="step" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i, duration: 0.5, ease: EASE }}>
                <span className="step__num serif-accent">0{i + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
                {step.link &&
                  (step.link.external ? (
                    <a href={step.link.href} target="_blank" rel="noreferrer" className="link-arrow">
                      {step.link.label} <span aria-hidden="true">→</span>
                    </a>
                  ) : (
                    <Link href={step.link.href} className="link-arrow">
                      {step.link.label} <span aria-hidden="true">→</span>
                    </Link>
                  ))}
              </motion.div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="join__foot">
        <a className="btn btn--outline" href={SITE.fivem} target="_blank" rel="noreferrer">
          Installer FiveM <span aria-hidden="true">↗</span>
        </a>
      </div>
    </>
  );
};
