import type { ReactNode } from 'react';
import type { Camp } from '@/lib/camp';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { Banniere } from '../Banniere';

type Props = { titre: string; texte: ReactNode; camp: Camp; image: string; adresse: string };

export const TeteRayon = ({ titre, texte, camp, image, adresse }: Props) => {
  const fil = [{ href: '/boutique/', label: 'Boutique' }, { label: titre }];
  return (
    <>
      <DonneesStructurees donnees={[filAriane([{ href: '/', label: 'Accueil' }, ...fil], adresse)]} />
      <Banniere camp={camp} photo={`boutique/rendus/${image}.avif`} titre={titre} accroche={texte} fil={fil} className="banniere--rayon" />
    </>
  );
};
