import { Bouton } from '@/components/Bouton';
import { Etal } from '@/components/boutique/Etal';
import { Photo } from '@/components/boutique/Photo';
import { Vitrine } from '@/components/boutique/Vitrine';
import { Fond } from '@/components/Fond';
import { Griffes } from '@/components/Griffes';
import { Lien } from '@/components/Lien';
import { Section } from '@/components/Section';
import { Vague } from '@/components/Vague';
import { RAYONS, rendu } from '@/lib/boutique';
import type { Camp } from '@/lib/camp';
import { metaPage, SITE } from '@/lib/site';

export const metadata = {
  ...metaPage({ titre: 'Boutique', description: 'La boutique de Story\u00a0V\u00a0: VIP, packs, véhicules, armes et objets.', photo: 'accueil' }),
  robots: { index: false },
};

const TOUS = RAYONS.flatMap(({ articles, livraison }) => articles.map((article) => ({ ...article, livraison })));
const PORTES: { id: string; titre: string; texte: string; camp: Camp; image: string }[] = [
  { id: 'vehicules', titre: 'Véhicules', texte: 'Introuvables au concessionnaire', camp: 'actualites', image: 'vehicule' },
  { id: 'vip', titre: 'VIP', texte: 'Trois niveaux, trente jours', camp: 'guides', image: 'vip-cartes' },
  { id: 'packs', titre: 'Packs', texte: 'De quoi bien démarrer', camp: 'staff', image: 'pack' },
  { id: 'armes', titre: 'Armes', texte: 'Du poing au fusil', camp: 'illegal', image: 'arme-biais' },
  { id: 'objets', titre: 'Objets', texte: 'Boosts, nitros, slot personnage', camp: 'faq', image: 'objets' },
];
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
        <ul className="portes">
          {PORTES.map(({ id, titre, texte, camp, image }) => (
            <li key={id} data-camp={camp}>
              <Lien href={`/boutique/${id}/`} className="porte">
                <Fond camp={camp} sizes="(min-width: 600px) 700px, 100vw" className="porte__fond" />
                <Photo src={rendu(image)} />
                <div>
                  <h3>{titre}</h3>
                  <p>{texte}</p>
                </div>
              </Lien>
            </li>
          ))}
        </ul>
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
        <div className="secours">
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
