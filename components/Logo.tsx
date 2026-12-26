import { withBase } from '@/lib/site';

type Props = { version?: 'rempli' | 'neon'; taille: number; alt?: string; priorite?: boolean; className?: string };

const FICHES = {
  rempli: { l: 1641, h: 1373, largeurs: [96, 160, 320, 640], repli: 320 },
  neon: { l: 1080, h: 900, largeurs: [360, 540, 864], repli: 540 },
};

export const Logo = ({ version = 'rempli', taille, alt = '', priorite = false, className = '' }: Props) => {
  const { l, h, largeurs, repli } = FICHES[version];
  return (
    <picture>
      <source type="image/avif" srcSet={largeurs.map((largeur) => `${withBase(`/logos/${version}-${largeur}.avif`)} ${largeur}w`).join(', ')} sizes={`${taille}px`} />
      <img
        className={`logo ${className}`.trim()}
        src={withBase(`/logos/${version}-${repli}.webp`)}
        width={taille}
        height={Math.round((taille * h) / l)}
        alt={alt}
        decoding="async"
        {...(priorite ? ({ loading: 'eager', fetchPriority: 'high' } as const) : ({ loading: 'lazy' } as const))}
      />
    </picture>
  );
};
