import type { ReactNode } from 'react';
import { TEINTES, type Camp } from '@/lib/camp';
import { withBase } from '@/lib/site';
import { OBJETS, type Objet } from '@/lib/visuels';
import { Fond } from '../Fond';
import { Griffes } from '../Griffes';

type PropsObjet = { objet: Objet; camp?: Camp; sizes: string };
type Props = PropsObjet & { className?: string; children?: ReactNode };

export const ImageObjet = ({ objet, camp = 'vert', sizes }: PropsObjet) => {
  const { l, h, largeurs, camps } = OBJETS[objet];
  const teinte = camps.includes(TEINTES[camp].slice(1)) ? TEINTES[camp] : '';
  const base = `/objets/${objet}${teinte}`;
  return (
    <picture key={base}>
      <source type="image/avif" srcSet={largeurs.map((largeur) => `${withBase(`${base}-${largeur}.avif`)} ${largeur}w`).join(', ')} sizes={sizes} />
      <img className="visuel" src={withBase(`${base}-${largeurs[1]}.webp`)} width={l} height={h} alt="" decoding="async" loading="lazy" />
    </picture>
  );
};

export const Scene = ({ objet, camp = 'vert', sizes, className = '', children }: Props) => (
  <div className={`scene ${className}`.trim()} data-camp={camp}>
    <Fond camp={camp} className="scene__fond" />
    <Griffes coin="bas" camp={camp} sizes="220px" />
    <div className="scene__objet">
      <ImageObjet objet={objet} camp={camp} sizes={sizes} />
    </div>
    {children}
  </div>
);
