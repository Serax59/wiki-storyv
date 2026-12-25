'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { NAV, SITE, withBase } from '@/lib/site';
import { EASE } from './motion';

const DiscordIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.5 19.5 0 0 0-4.9 1.4C.6 9 -.3 13.6.1 18.1a19.8 19.8 0 0 0 6 3l1.3-2.1a12.7 12.7 0 0 1-2-1l.5-.4a14 14 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.7 19.7 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7ZM8.5 15.3c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm7 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z" />
  </svg>
);

export const Header = () => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 24));

  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => pathname.startsWith(href);

  return (
    <header className="header-shell">
      <motion.div
        className={`header ${scrolled ? 'header--scrolled' : ''}`}
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <Link href="/" className="brand" aria-label="Story V, accueil">
          <img src={withBase('/images/logo.png')} alt="" width={40} height={34} />
          <span>
            <span>
              Story <b>V</b>
            </span>
            <small>Roleplay</small>
          </span>
        </Link>

        <nav className="nav" aria-label="Navigation principale">
          {NAV.map((link) => (
            <Link key={link.href} href={link.href} className={`nav__link ${isActive(link.href) ? 'is-active' : ''}`}>
              {isActive(link.href) && (
                <motion.span layoutId="nav-pill" className="nav__pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              )}
              <span className="nav__label">{link.label}</span>
            </Link>
          ))}
          <a className="nav__link" href={SITE.discord} target="_blank" rel="noreferrer">
            <span className="nav__label">Support</span>
          </a>
        </nav>

        <div className="header__actions">
          <a className="icon-btn" href={SITE.discord} target="_blank" rel="noreferrer" aria-label="Rejoindre le Discord Story V">
            <DiscordIcon />
          </a>
          <Link className="btn btn--accent btn--sm" href="/guides/installer-fivem/">
            Jouer
          </Link>
          <button
            type="button"
            className="burger"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <motion.span animate={open ? { rotate: 45, y: 4 } : { rotate: 0, y: 0 }} />
            <motion.span animate={open ? { rotate: -45, y: -4 } : { rotate: 0, y: 0 }} />
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="mobile-nav"
            aria-label="Menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {[...NAV, { href: '/faq/', label: 'FAQ' }].map((link, index) => (
              <motion.div key={link.href} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * index }}>
                <Link href={link.href} className={isActive(link.href) ? 'is-active' : ''}>
                  {link.label}
                </Link>
              </motion.div>
            ))}
            <a className="btn btn--accent" href={SITE.discord} target="_blank" rel="noreferrer">
              Rejoindre le Discord
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};

export { DiscordIcon };
