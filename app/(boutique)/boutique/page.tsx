import { Etal } from '@/components/boutique/Etal';
import { Photo } from '@/components/boutique/Photo';
import { Vitrine } from '@/components/boutique/Vitrine';
import { Fond } from '@/components/Fond';
import { Lien } from '@/components/Lien';
import { Section } from '@/components/Section';
import { Vague } from '@/components/Vague';
import { articleDe, RAYONS, rendu } from '@/lib/boutique';
import type { Camp } from '@/lib/camp';
import { metaPage } from '@/lib/site';

export const metadata = {
  ...metaPage({ titre: 'Boutique', description: 'La boutique de Story\u00a0V\u00a0: VIP, packs, véhicules, armes et objets.', photo: 'accueil' }),
  robots: { index: false },
};

const TOUS = RAYONS.flatMap(({ articles }) => articles);
const PORTES: { id: string; titre: string; texte: string; camp: Camp; image: string }[] = [
  { id: 'vehicules', titre: 'Véhicules', texte: 'Introuvables au concessionnaire', camp: 'actualites', image: articleDe('Obey SR8')!.photos[0]! },
  { id: 'vip', titre: 'VIP', texte: 'Trois niveaux, trente jours', camp: 'guides', image: rendu('couronne3') },
  { id: 'packs', titre: 'Packs', texte: 'Une voiture et de quoi démarrer', camp: 'staff', image: articleDe('Pack Élite')!.photos[0]! },
  { id: 'armes', titre: 'Armes', texte: 'Permanentes', camp: 'illegal', image: articleDe('MCX')!.photos[0]! },
  { id: 'objets', titre: 'Objets', texte: 'Slot personnage, boosts, nitros', camp: 'faq', image: rendu('boost3') },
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
            <h1>La boutique de Story&nbsp;V</h1>
            <p className="accroche">Des modèles introuvables au concessionnaire, et de quoi soutenir le serveur.</p>
          </div>
          <Vitrine articles={TOUS.filter(({ nouveau }) => nouveau)} />
        </div>
      </header>

      <Section titre="Les rayons">
        <ul className="portes">
          {PORTES.map(({ id, titre, texte, camp, image }) => (
            <li key={id} data-camp={camp}>
              <Lien href={`/boutique/${id}/`} className="porte">
                <Fond camp={camp} sizes="(min-width: 1024px) 620px, 100vw" className="porte__fond" />
                <Photo src={image} sizes="(min-width: 1024px) 620px, 100vw" />
                <h3>{titre}</h3>
                <p>{texte}</p>
              </Lien>
            </li>
          ))}
        </ul>
      </Section>

      <Section alterne vague titre="Éditions limitées" texte="Dix exemplaires de chaque. Ensuite, c’est fini.">
        <Etal articles={TOUS.filter(({ limite }) => limite)} livraison="Il est à toi pour de bon." />
      </Section>

      <Section vague="b" titre="Comment ça se passe">
        <ol className="etapes">
          {ETAPES.map(([nom, texte]) => (
            <li key={nom}>
              <h3>{nom}</h3>
              <p>{texte}</p>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}
