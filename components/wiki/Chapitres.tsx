import { campDe } from '@/lib/camp';
import type { Doc } from '@/lib/content';
import { getVolets, nomCourt } from '@/lib/volets';
import { Icone } from '../Icone';
import { Lien } from '../Lien';

export const Chapitres = ({ page }: { page: Doc }) => (
  <nav className="plan" aria-labelledby="titre-plan">
    <div className="plan__cadre">
      <h2 id="titre-plan">Toutes les pages</h2>
      {getVolets().map(({ titre, pages }) => (
        <details key={titre} name="plan" open={pages.includes(page)}>
          <summary>
            {titre} <Icone nom="chevron-down" />
          </summary>
          <ul className="sommaire__liste">
            {pages.map((autre) => (
              <li key={autre.href} data-camp={campDe(autre.href)}>
                <Lien href={autre.href} scroll={false} aria-current={autre === page ? 'page' : undefined}>
                  <span className="entailles" aria-hidden="true" />
                  {nomCourt(autre)}
                </Lien>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </div>
  </nav>
);
