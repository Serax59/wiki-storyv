import type { ReactNode } from 'react';
import type { Camp } from '@/lib/camp';
import { Banniere } from '../Banniere';

type Props = { titre: string; texte: ReactNode; camp: Camp; image: string };

export const TeteRayon = ({ titre, texte, camp, image }: Props) => (
  <Banniere camp={camp} photo={`boutique/rendus/${image}.avif`} titre={titre} accroche={texte} fil={[{ href: '/boutique/', label: 'Boutique' }, { label: titre }]} className="banniere--rayon" />
);
