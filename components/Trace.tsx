import type { Trace as Dessin } from './icones/traces';

type Props = { trace: Dessin; taille?: number; className?: string };

const TRAIT = { fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const Trace = ({ trace, taille = 20, className = '' }: Props) => {
  const plein = typeof trace === 'object';
  return (
    <svg className={`icone ${className}`.trim()} width={taille} height={taille} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...(plein ? { fill: 'currentColor' } : TRAIT)}>
      <path d={plein ? trace.plein : trace} />
    </svg>
  );
};
