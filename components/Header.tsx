import { NAV, SITE } from '@/lib/site';
import { Bouton } from './Bouton';
import { BoutonAdmin } from './BoutonAdmin';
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
        <BoutonAdmin className="menu-mobile__admin" />
        <Bouton taille="grand" href={SITE.discord} icone="discord">
          Rejoindre le Discord
        </Bouton>
        <GriffesPage className="menu-mobile__griffe" sizes="190px" />
      </MenuMobile>
      <nav className="onglets" aria-label="Navigation principale">
        {NAV.map((lien) => (
          <LienMenu key={lien.label} {...lien} className="onglet" />
        ))}
      </nav>
      <OuvrirRecherche />
      <BoutonAdmin className="entete__admin" />
      <Bouton className="entete__discord" taille="compact" variante="secondaire" href={SITE.discord} icone="discord">
        Rejoindre le Discord
      </Bouton>
    </div>
  </header>
);
