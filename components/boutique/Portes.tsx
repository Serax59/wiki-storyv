import { rendu } from '@/lib/boutique';
import type { Camp } from '@/lib/camp';
import { Fond } from '../Fond';
import { Lien } from '../Lien';
import { Photo } from './Photo';

const PORTES: { id: string; titre: string; texte: string; camp: Camp; image: string }[] = [
  { id: 'vehicules', titre: 'Véhicules', texte: 'Livrés dans ton garage', camp: 'actualites', image: 'vehicule' },
  { id: 'vip', titre: 'VIP', texte: 'Trois niveaux, trente jours', camp: 'guides', image: 'vip-cartes' },
  { id: 'packs', titre: 'Packs', texte: 'De quoi bien démarrer', camp: 'staff', image: 'pack' },
  { id: 'armes', titre: 'Armes', texte: 'Du poing au fusil', camp: 'illegal', image: 'arme-biais' },
  { id: 'objets', titre: 'Objets', texte: 'Boosts, nitros, slot personnage', camp: 'faq', image: 'objets' },
];

const Liste = ({ sauf }: { sauf?: string }) => (
  <ul className="portes">
    {PORTES.filter(({ id }) => id !== sauf).map(({ id, titre, texte, camp, image }) => (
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
);

export const Portes = ({ sauf, titre = sauf && 'Il te faut quoi d’autre\u00a0?' }: { sauf?: string; titre?: string }) =>
  !titre ? (
    <Liste />
  ) : (
    <div className="portes-suite">
      <h2>{titre}</h2>
      <Liste sauf={sauf} />
    </div>
  );
