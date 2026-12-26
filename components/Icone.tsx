import { ICONES, type NomIcone } from './icones';
import { Trace } from './Trace';

type Props = { nom: NomIcone; taille?: number; className?: string };

export const Icone = ({ nom, taille, className }: Props) => <Trace trace={ICONES[nom]} taille={taille} className={className} />;
