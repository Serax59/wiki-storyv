import { TEINTES, type Camp } from '@/lib/camp';
import { withBase } from '@/lib/site';

type Props = { coin: 'haut' | 'bas'; camp?: Camp; sizes?: string; priorite?: boolean; className?: string };

export const Griffes = ({ coin, camp = 'vert', sizes = '(min-width: 1770px) 336px, (min-width: 600px) 19vw, 112px', priorite = false, className = '' }: Props) => {
  const base = `/griffes/${coin === 'haut' ? 'hg' : 'bd'}${TEINTES[camp]}`;
  return (
    <picture>
      <source type="image/avif" srcSet={[320, 640, 1003].map((l) => `${withBase(`${base}-${l}.avif`)} ${l}w`).join(', ')} sizes={sizes} />
      <img
        className={`griffe griffe--${coin} ${className}`.trim()}
        src={withBase(`${base}-480.webp`)}
        width={1003}
        height={810}
        alt=""
        decoding="async"
        loading={priorite ? 'eager' : 'lazy'}
      />
    </picture>
  );
};
