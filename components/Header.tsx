import { NAV } from '@/lib/site';
import { BoutonRejoindre } from './BoutonRejoindre';
import { EtatEntete } from './EtatEntete';
import { GriffesPage } from './GriffesPage';
import { LienMenu } from './LienMenu';
import { MenuMobile } from './MenuMobile';
import { OuvrirRecherche } from './recherche/OuvrirRecherche';

export const Header = () => (
  <header className="entete">
    <EtatEntete />
    <div className="cadre entete__cadre">
      <button type="button" className="entete__burger" popoverTarget="menu-mobile">
        <span aria-hidden="true">
          <i />
          <i />
        </span>
        Menu
      </button>
      <MenuMobile>
        <nav aria-label="Menu">
          <ul>
            {NAV.map((lien) => (
              <li key={lien.label}>
                <LienMenu {...lien} />
              </li>
            ))}
          </ul>
        </nav>
        <BoutonRejoindre taille="grand" />
        <GriffesPage className="menu-mobile__griffe" sizes="190px" />
      </MenuMobile>
      <nav className="onglets" aria-label="Navigation principale">
        {NAV.map((lien) => (
          <LienMenu key={lien.label} {...lien} className="onglet" />
        ))}
      </nav>
      <OuvrirRecherche />
      <BoutonRejoindre className="entete__discord" taille="compact" variante="secondaire" />
    </div>
  </header>
);
