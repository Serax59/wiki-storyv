import { ONGLETS } from '@/lib/boutique';
import { Bouton } from '../Bouton';
import { EtatEntete } from '../EtatEntete';
import { GriffesPage } from '../GriffesPage';
import { MenuMobile } from '../MenuMobile';
import { LienPanier } from './LienPanier';
import { Onglet } from './Onglet';

export const EnteteBoutique = () => (
  <header className="entete entete--boutique">
    <EtatEntete />
    <div className="cadre entete__cadre">
      <button type="button" className="entete__burger" popoverTarget="menu-mobile">
        <span aria-hidden="true">
          <i />
          <i />
        </span>
        Catégories
      </button>
      <MenuMobile>
        <nav aria-label="Catégories">
          <ul>
            {ONGLETS.map((onglet) => (
              <li key={onglet.href}>
                <Onglet {...onglet} className="menu__lien" />
              </li>
            ))}
          </ul>
        </nav>
        <Bouton taille="grand" variante="secondaire" href="/">
          Retour au site
        </Bouton>
        <GriffesPage className="menu-mobile__griffe" sizes="190px" />
      </MenuMobile>
      <nav className="onglets" aria-label="Catégories de la boutique">
        {ONGLETS.map((onglet) => (
          <Onglet key={onglet.href} {...onglet} className="onglet" />
        ))}
      </nav>
      <Bouton className="entete__discord" taille="compact" variante="secondaire" href="/">
        Retour au site
      </Bouton>
      <LienPanier />
    </div>
  </header>
);
