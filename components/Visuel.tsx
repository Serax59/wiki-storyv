import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { TEINTES, type Camp } from '@/lib/camp';
import { withBase } from '@/lib/site';
import { objetDe, OBJETS } from '@/lib/visuels';

type Props = { nom: string | null | undefined; camp?: Camp; sizes?: string; priorite?: boolean; className?: string };

export const Visuel = ({ nom, camp = 'vert', sizes = '(min-width: 1024px) 420px, 45vw', priorite = false, className = '' }: Props) => {
  const fichier = (nom ?? '').replace(/^\/?(public\/)?images\//, '');
  const cle = fichier.replace(/\.(jpe?g|png|webp|avif)$/i, '');
  const chargement = priorite ? ({ loading: 'eager', fetchPriority: 'high' } as const) : ({ loading: 'lazy' } as const);

  const connu = objetDe(cle);
  if (!connu && fichier && existsSync(join(process.cwd(), 'public', 'images', fichier))) {
    return <img className={`visuel visuel--image ${className}`.trim()} src={withBase(`/images/${fichier}`)} alt="" decoding="async" {...chargement} />;
  }

  const objet = connu ?? 'livre';
  const { l, h, largeurs, camps } = OBJETS[objet];
  const teinte = TEINTES[camp];
  const base = `/objets/${objet}${camps.includes(teinte.slice(1)) ? teinte : ''}`;
  return (
    <picture>
      <source type="image/avif" srcSet={largeurs.map((largeur) => `${withBase(`${base}-${largeur}.avif`)} ${largeur}w`).join(', ')} sizes={sizes} />
      <img className={`visuel ${className}`.trim()} src={withBase(`${base}-${largeurs[1]}.webp`)} width={l} height={h} alt="" decoding="async" {...chargement} />
    </picture>
  );
};
