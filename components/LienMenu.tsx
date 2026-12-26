'use client';

import { usePathname } from 'next/navigation';
import { Lien } from './Lien';

export const LienMenu = ({ href, label }: { href?: string; label: string }) => {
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
    <Lien href={href} className="menu__lien" aria-current={etat}>
      <span className="entailles" aria-hidden="true" />
      {label}
    </Lien>
  );
};
