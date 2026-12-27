'use client';

import { usePathname } from 'next/navigation';
import { Lien } from '../Lien';

export const Onglet = ({ href, label, className }: { href: string; label: string; className: string }) => (
  <Lien href={href} className={className} aria-current={usePathname() === href ? 'page' : undefined}>
    <span className="entailles" aria-hidden="true" />
    {label}
  </Lien>
);
