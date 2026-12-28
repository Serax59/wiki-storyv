'use client';

import { usePathname } from 'next/navigation';
import { Lien } from './Lien';

export const LienMenu = ({ href, label, className = 'menu__lien' }: { href?: string; label: string; className?: string }) => {
  const chemin = usePathname();
  if (!href) {
    return (
      <span className="menu__lien menu__lien--bientot">
        {label} <small>Bientôt</small>
      </span>
    );
  }
  const etat = chemin === href ? 'page' : href !== '/' && chemin.startsWith(href) ? 'true' : undefined;
  return (
    <Lien href={href} className={className} aria-current={etat}>
      <span className="entailles" aria-hidden="true" />
      {label}
    </Lien>
  );
};
