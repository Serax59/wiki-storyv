import { SITE } from '@/lib/site';
import { BoutonAnimations } from './BoutonAnimations';
import { Icone } from './Icone';
import { Lien } from './Lien';
import { Vague } from './Vague';

const COLONNES = [
  { titre: 'Serveur', liens: [['/wiki/', 'Wiki'], ['/actualites/', 'Actualités'], ['/recrutements/', 'Recrutements'], ['/faq/', 'FAQ'], ['/quiz/', 'Quiz']] },
  { titre: 'Règlement', liens: [['/wiki/reglement/general/', 'Règlement général'], ['/wiki/reglement/rp/', 'Règles RP'], ['/wiki/reglement/discord/', 'Discord et streams'], ['/wiki/reglement/sanctions/', 'Sanctions et recours'], ['/historique/', 'Dernières modifications']] },
  { titre: 'Bien démarrer', liens: [['/guides/installer-fivem/', 'Installer FiveM'], ['/guides/relier-discord/', 'Relier Discord'], ['/guides/vider-cache/', 'Vider le cache'], ['/guides/', 'Tous les guides']] },
];

export const Footer = () => (
  <footer className="pied">
    <Vague trace="b" ton="couche" />
    <div className="cadre">
      <div className="pied__plan">
        {COLONNES.map(({ titre, liens }) => (
          <nav key={titre} aria-label={titre}>
            <h2>{titre}</h2>
            <ul>
              {liens.map(([href, label]) => (
                <li key={href}>
                  <Lien href={href}>{label}</Lien>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="pied__bas">
        <p>© 2026 {SITE.name}</p>
        <Lien href={SITE.discord}>
          <Icone nom="discord" /> Discord
        </Lien>
        <Lien href="/confidentialite/">Confidentialité</Lien>
        <Lien href="/staff/">Espace staff</Lien>
        <BoutonAnimations />
        <p>Non affilié à Rockstar Games ni à <span className="insecable">Take-Two Interactive.</span></p>
      </div>
    </div>
  </footer>
);
