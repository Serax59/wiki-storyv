import type { ReactNode } from 'react';
import { withBase } from '@/lib/site';

type Props = { src?: string; alt?: string; priorite?: boolean; sizes?: string; repli?: ReactNode };

export const Photo = ({ src, alt = '', priorite = false, sizes = '(min-width: 1024px) 420px, (min-width: 600px) 50vw, 100vw', repli }: Props) => (
  <span className={['photo', !src && 'photo--vide', src?.includes('/rendus/') && 'photo--rendu', src?.includes('/couronne') && 'photo--couronne', src?.includes('/arme-') && 'photo--arme'].filter(Boolean).join(' ')}>
    {src ? <img src={withBase(src)} srcSet={src.includes('/photos/') ? `${withBase(src.replace('1280', '640'))} 640w, ${withBase(src)} 1280w` : undefined} sizes={src.includes('/photos/') ? sizes : undefined} alt={alt} width={1280} height={720} decoding="async" loading={priorite ? 'eager' : 'lazy'} fetchPriority={priorite ? 'high' : undefined} /> : repli}
  </span>
);
