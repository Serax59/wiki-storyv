import type { ReactNode } from 'react';
import { withBase } from '@/lib/site';

type Props = { src?: string; alt?: string; priorite?: boolean; sizes?: string; repli?: ReactNode };

export const Photo = ({ src, alt = '', priorite = false, sizes = '(min-width: 1024px) 420px, (min-width: 600px) 50vw, calc(100vw - 40px)', repli }: Props) => (
  <span className={['photo', !src && 'photo--vide', src?.includes('/rendus/') && 'photo--rendu', src?.includes('/vip-') && 'photo--vip', src?.includes('/arme-') && 'photo--arme'].filter(Boolean).join(' ')}>
    {src ? <img src={withBase(src)} srcSet={src.includes('/photos/') ? [640, 960, 1280].map((l) => `${withBase(src.replace('1280', String(l)))} ${l}w`).join(', ') : undefined} sizes={src.includes('/photos/') ? sizes : undefined} alt={alt} width={1280} height={720} decoding="async" loading={priorite ? 'eager' : 'lazy'} fetchPriority={priorite ? 'high' : undefined} /> : repli}
  </span>
);
