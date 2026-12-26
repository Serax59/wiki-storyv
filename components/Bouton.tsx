import type { ComponentProps, ReactNode } from 'react';
import { Icone } from './Icone';
import type { NomIcone } from './icones';
import { Lien } from './Lien';

type Apparence = {
  variante?: 'principal' | 'secondaire';
  taille?: 'grand' | 'compact';
  icone?: NomIcone;
  iconeFin?: NomIcone;
  className?: string;
  children: ReactNode;
};
type Props = Apparence & (({ href: string } & Omit<ComponentProps<'a'>, 'href' | 'ref'>) | ({ href?: undefined } & ComponentProps<'button'>));

export const Bouton = ({ variante = 'principal', taille, icone, iconeFin, className = '', children, ...reste }: Props) => {
  const classes = ['bouton', `bouton--${variante}`, taille && `bouton--${taille}`, className].filter(Boolean).join(' ');
  const contenu = (
    <>
      {icone && <Icone nom={icone} />}
      {children}
      {iconeFin && <Icone nom={iconeFin} taille={18} />}
    </>
  );
  return reste.href === undefined ? (
    <button type="button" {...reste} className={classes}>
      {contenu}
    </button>
  ) : (
    <Lien {...reste} className={classes}>
      {contenu}
    </Lien>
  );
};
