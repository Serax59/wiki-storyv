import type { Changement, Morceau } from '@/lib/comparer';

const NATURES = { ajout: 'Ajouté', retrait: 'Retiré', modification: 'Modifié' } as const;
const BALISES = { egal: 'span', retire: 'del', ajoute: 'ins' } as const;

const Passage = ({ titre, morceaux }: { titre: string; morceaux: Morceau[] }) => (
  <div>
    <b>{titre}</b>
    <p>
      {morceaux.map(({ type, texte }, rang) => {
        const Balise = BALISES[type];
        return <Balise key={rang}>{texte}</Balise>;
      })}
    </p>
  </div>
);

export const Differences = ({ changements }: { changements: Changement[] }) => (
  <ul className="differences">
    {changements.map(({ section, nature, avant, apres }, rang) => (
      <li key={rang}>
        <h3>
          {section} <small>{NATURES[nature]}</small>
        </h3>
        <div className="differences__passages">
          {avant.length > 0 && <Passage titre="Avant" morceaux={avant} />}
          {apres.length > 0 && <Passage titre="Après" morceaux={apres} />}
        </div>
      </li>
    ))}
  </ul>
);
