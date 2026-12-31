import { Bouton } from '@/components/Bouton';
import { Etal } from '@/components/boutique/Etal';
import { Portes } from '@/components/boutique/Portes';
import { Vitrine } from '@/components/boutique/Vitrine';
import { Fond } from '@/components/Fond';
import { Griffes } from '@/components/Griffes';
import { Section } from '@/components/Section';
import { Vague } from '@/components/Vague';
import { RAYONS } from '@/lib/boutique';
import { metaPage, SITE } from '@/lib/site';

export const metadata = metaPage({ titre: 'Boutique', description: 'La boutique de Story\u00a0V\u00a0: VIP, packs, véhicules, armes et objets.', photo: 'accueil' });

const TOUS = RAYONS.flatMap(({ articles, livraison }) => articles.map((article) => ({ ...article, livraison })));
const ETAPES = [
  ['Remplis ton panier', 'Choisis tes articles, ils restent dans ton panier même si tu quittes la page.'],
  ['Paie chez Tebex', 'Entre ton ID boutique, ou celui de la personne à qui tu fais un cadeau. Connecte ton compte Cfx.re, puis choisis ton moyen de paiement.'],
  ['Retourne en ville', 'Reste connecté\u00a0: ton achat arrive en quelques minutes.'],
];

export default function Boutique() {
  return (
    <>
      <header className="comptoir sous-entete" data-camp="vert">
        <Fond priorite className="comptoir__fond" />
        <Vague className="comptoir__vague" />
        <div className="cadre comptoir__cadre">
          <div className="comptoir__texte">
            <h1>Fais-toi remarquer en&nbsp;ville</h1>
            <p className="accroche">Des modèles introuvables au concessionnaire, et de quoi soutenir le serveur.</p>
            <div className="boutons">
              <Bouton href="/boutique/vehicules/">Voir les véhicules</Bouton>
              <Bouton href="/boutique/vip/" variante="secondaire">
                Voir les VIP
              </Bouton>
            </div>
          </div>
          <Vitrine articles={TOUS.filter(({ nouveau }) => nouveau)} />
        </div>
      </header>

      <Section
        titre="Bientôt introuvables"
        action={
          <p className="tirage">
            <b>10</b>
            <span>
              exemplaires par modèle
              <i aria-hidden="true" />
              Jamais réédités
            </span>
          </p>
        }
      >
        <Etal articles={TOUS.filter(({ limite }) => limite)} />
      </Section>

      <Section alterne vague titre={<>Il te faut&nbsp;quoi&nbsp;?</>}>
        <Portes />
      </Section>

      <Section
        vague="b"
        titre="Comment ça se passe"
        action={
          <Bouton href="/boutique/panier/" variante="secondaire">
            Voir mon panier
          </Bouton>
        }
      >
        <ol className="demarche">
          {ETAPES.map(([nom, texte]) => (
            <li key={nom}>
              <h3>{nom}</h3>
              <p>{texte}</p>
            </li>
          ))}
        </ol>
        <div className="aide-achat">
          <Griffes coin="bas" sizes="260px" />
          <div>
            <h3>Un souci avec un achat&nbsp;?</h3>
            <p>Ouvre un ticket sur le Discord. Le staff te répond en privé.</p>
          </div>
          <Bouton href={SITE.discord} icone="discord">
            Demander de l’aide
          </Bouton>
        </div>
      </Section>
    </>
  );
}
