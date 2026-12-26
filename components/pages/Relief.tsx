import type { ReactNode } from 'react';
import type { Camp } from '@/lib/camp';
import { Fond } from '../Fond';
import { Visuel } from '../Visuel';

type Props = { photo: string; camp?: Camp; griffes?: 'bas' | 'non'; sizes?: string; className?: string; children?: ReactNode };

export const Relief = ({ photo, camp = 'vert', griffes = 'non', sizes, className = '', children }: Props) => (
  <div className={`relief ${className}`.trim()}>
    <Fond camp={camp} griffes={griffes} className="relief__fond" />
    {children}
    <Visuel nom={photo} camp={camp} sizes={sizes} />
  </div>
);
