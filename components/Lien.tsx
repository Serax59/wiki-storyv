import Link from 'next/link';
import type { ComponentProps } from 'react';
import { withBase } from '@/lib/site';

type Props = Omit<ComponentProps<'a'>, 'href' | 'ref'> & { href: string; scroll?: boolean };

export const Lien = ({ href, children, ...reste }: Props) =>
  /^https?:/.test(href) ? (
    <a href={href} target="_blank" rel="noreferrer" {...reste}>
      {children}
      <span className="sr-only"> (nouvel onglet)</span>
    </a>
  ) : href.startsWith('/staff/') ? (
    <a href={withBase(href)} {...reste}>
      {children}
    </a>
  ) : (
    <Link href={href} prefetch={false} {...reste}>
      {children}
    </Link>
  );
