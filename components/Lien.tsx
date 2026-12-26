import Link from 'next/link';
import type { ComponentProps } from 'react';

type Props = Omit<ComponentProps<'a'>, 'href' | 'ref'> & { href: string };

export const Lien = ({ href, children, ...reste }: Props) =>
  /^https?:/.test(href) ? (
    <a href={href} target="_blank" rel="noreferrer" {...reste}>
      {children}
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  ) : (
    <Link href={href} prefetch={false} {...reste}>
      {children}
    </Link>
  );
