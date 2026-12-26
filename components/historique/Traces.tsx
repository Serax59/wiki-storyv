import { campDe } from '@/lib/camp';
import type { Entree } from '@/lib/registre';
import { Lien } from '../Lien';
import './historique.css';

type Props = { entrees: Entree[]; max?: number; niveau?: 'h2' | 'h3' };

const parJour = (entrees: Entree[]) => {
  const jours: Entree[][] = [];
  for (const entree of entrees) {
    const dernier = jours.at(-1);
    if (dernier?.[0]!.jour === entree.jour && dernier[0].annee === entree.annee) dernier.push(entree);
    else jours.push([entree]);
  }
  return jours;
};

export const Traces = ({ entrees, max = Infinity, niveau: Titre = 'h2' }: Props) => (
  <ol className="jours">
    {parJour(entrees).map((lot) => {
      const [{ iso: jourIso, jour, annee }] = lot as [Entree, ...Entree[]];
      return (
        <li key={`${jour}/${annee}`} className="jour">
          <time className="jour__date" dateTime={jourIso.slice(0, 10)}>
            {jour}
            <small>/{annee}</small>
          </time>
          <ol className="traces">
            {lot.map(({ commit, iso, heure, auteur, titre, pages }) => {
              const montrees = pages.length > max + 1 ? pages.slice(0, max) : pages;
              return (
                <li key={commit} className="trace">
                  <div className="trace__texte">
                    <time dateTime={iso}>{heure}</time>
                    <Titre>{titre}</Titre>
                    <p>{auteur}</p>
                  </div>
                  <ul className="trace__pages">
                    {montrees.map(({ href, page, titre: nom, libelle }) => (
                      <li key={href} data-camp={campDe(page)}>
                        <Lien href={href}>
                          <span className="griffable">
                            <span className="entailles" aria-hidden="true" />
                            {nom}
                          </span>
                          <small>{libelle}</small>
                        </Lien>
                      </li>
                    ))}
                    {montrees.length < pages.length && <li className="trace__reste">et {pages.length - montrees.length} autres pages</li>}
                  </ul>
                </li>
              );
            })}
          </ol>
        </li>
      );
    })}
  </ol>
);
