import { SITE } from '@/lib/site';
import { Bouton } from '../Bouton';
import { BoutonAnimations } from '../BoutonAnimations';
import { Fond } from '../Fond';
import { LogoAnime } from '../LogoAnime';
import { Vague } from '../Vague';
import { Roleplay } from '../marque/Roleplay';
import { Profondeur } from './Profondeur';

const FAITS = [
  ['Gratuit pour tous', 'GTA\u00a0V sur PC\u00a0? La ville t’est ouverte.'],
  ['Sans whitelist', 'Lis le règlement, relie ton Discord, entre en ville.'],
  ['Tout à la voix', 'Un micro correct est obligatoire pour jouer.'],
  ['Staff à l’écoute', 'Un souci\u00a0? Écris au bot Story\u00a0V, on prend le relais.'],
];

export const Heros = () => (
  <section className="sous-entete ouverture">
    <Fond griffes="bas" etincelles="griffures" priorite sizes="max(100vw, 180vh)" className="heros">
      <Profondeur />
      <div className="heros__lumiere" />
      <div className="cadre heros__centre">
        <div className="heros__logo">
          <LogoAnime alt="Story V" priorite />
          <Roleplay />
        </div>
        <h1>
          <span>Bienvenue à Los&nbsp;Santos.</span> <span>Écris ta&nbsp;Story.</span>
        </h1>
        <p className="accroche">
          Story&nbsp;V est un serveur GTA&nbsp;RP français sur FiveM. Patron, braqueur, flic ou ambulancier&nbsp;: prends ta place en ville, elle retiendra ton&nbsp;nom.
        </p>
        <div className="boutons">
          <Bouton taille="grand" href={SITE.discord} icone="discord">
            Rejoindre le Discord
          </Bouton>
          <Bouton taille="grand" variante="secondaire" href="/guides/installer-fivem/">
            Préparer ma connexion
          </Bouton>
        </div>
        <BoutonAnimations className="heros__animations" />
      </div>
    </Fond>
    <div className="faits">
      <Vague />
      <dl className="cadre">
        {FAITS.map(([titre, detail]) => (
          <div key={titre}>
            <dt>{titre}</dt>
            <dd>{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);
