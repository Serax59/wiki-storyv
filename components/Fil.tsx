import { Lien } from './Lien';

export type Etape = { href?: string; label: string };

export const Fil = ({ etapes }: { etapes: Etape[] }) => (
  <nav aria-label="Fil d’Ariane">
    <ol className="fil">
      {etapes.map(({ href, label }) => (
        <li key={label}>{href ? <Lien href={href}>{label}</Lien> : <span aria-current="page">{label}</span>}</li>
      ))}
    </ol>
  </nav>
);
