import type { ReactNode } from 'react';
import { TEINTES, type Camp } from '@/lib/camp';
import { withBase } from '@/lib/site';
import { Etincelles } from './Etincelles';
import { Griffes } from './Griffes';

type Props = {
  camp?: Camp;
  griffes?: 'coins' | 'bas' | 'haut' | 'non';
  etincelles?: boolean | 'griffures';
  priorite?: boolean;
  sizes?: string;
  className?: string;
  children?: ReactNode;
};

const jeu = (base: string, largeurs: number[]) => largeurs.map((l) => `${withBase(`/fonds/${base}-${l}.avif`)} ${l}w`).join(', ');

export const Fond = ({ camp = 'vert', griffes = 'non', etincelles = false, priorite = false, sizes = '100vw', className = '', children }: Props) => {
  const teinte = TEINTES[camp];
  const chargement = priorite ? ({ loading: 'eager', fetchPriority: 'high' } as const) : ({ loading: 'lazy' } as const);
  const portrait = '(max-width: 767px) and (orientation: portrait)';
  return (
    <div className={`fond ${className}`.trim()} data-camp={camp}>
      <picture>
        <source media={portrait} type="image/avif" srcSet={jeu(`vagues-mobile${teinte}`, [540, 1080])} sizes="100vw" width={1080} height={1920} />
        <source media={portrait} srcSet={withBase(`/fonds/vagues-mobile${teinte}-720.webp`)} width={720} height={1280} />
        <source type="image/avif" srcSet={jeu(`vagues${teinte}`, [960, 1600, 2560])} sizes={sizes} />
        <img className="fond__vagues" src={withBase(`/fonds/vagues${teinte}-1600.webp`)} width={1600} height={900} alt="" decoding="async" {...chargement} />
      </picture>
      {etincelles && <Etincelles griffures={etincelles === 'griffures'} />}
      {(griffes === 'coins' || griffes === 'haut') && <Griffes coin="haut" camp={camp} priorite={priorite} />}
      {(griffes === 'coins' || griffes === 'bas') && <Griffes coin="bas" camp={camp} priorite={priorite} />}
      {children}
    </div>
  );
};
