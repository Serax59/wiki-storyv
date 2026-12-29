import { campDe } from '@/lib/camp';
import { getVolets } from '@/lib/volets';
import { Lien } from '../Lien';

export const EnBref = () =>
  getVolets().map(({ titre, pages }) => (
    <div key={titre} className="bref">
      <h3>{titre}</h3>
      {pages
        .filter(({ slug }) => slug.length > 1)
        .map(({ href, title, essentiel }) => (
          <div key={href} className="bref__page" data-camp={campDe(href)}>
            <h4>
              <Lien className="lien-texte" href={href}>
                {title}
              </Lien>
            </h4>
            <ul className="bref__points">
              {essentiel.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        ))}
    </div>
  ));
