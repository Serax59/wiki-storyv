import { Ajouter, Prix } from '@/components/boutique/Offre';
import { Photo } from '@/components/boutique/Photo';
import { Portes } from '@/components/boutique/Portes';
import { Rangee } from '@/components/boutique/Reglages';
import { TeteRayon } from '@/components/boutique/TeteRayon';
import { Trace } from '@/components/Trace';
import { badgeCheck, car, handCoins, headphones } from '@/components/icones/traces';
import { AVANTAGES, VIP } from '@/lib/boutique';
import { metaPage } from '@/lib/site';

export const metadata = metaPage({ titre: 'VIP, boutique', description: 'VIP, VIP+ et MVP\u00a0: les trois grades de Story\u00a0V et tous leurs avantages.', photo: 'accueil' });

const COMMUNS = [
  { trace: car, nom: 'Mode drift', texte: 'À activer quand tu veux.' },
  { trace: headphones, nom: 'Musique partout', texte: 'En voiture, et avec la BoomBox à pied.' },
  { trace: handCoins, nom: 'Revente en un clic', texte: 'Tout ton stock part d’un coup.' },
  { trace: badgeCheck, nom: 'Voiture propre', texte: 'Lavée à chaque sortie de garage.' },
];

export default function PageVip() {
  return (
    <div data-camp="guides" className="rayon">
      <TeteRayon adresse="/boutique/vip/" titre="VIP" texte="Trente jours par achat, sans abonnement." camp="guides" image="vip-cartes" />
      <section className="cadre rayon__corps">
        <h2 className="sr-only">Les trois VIP</h2>
        <ul className="vips">
          {VIP.map((vip, i) => (
            <Rangee key={vip.nom} nom={vip.nom}>
              <Photo src={vip.photos[0]} alt={vip.nom} priorite />
              <h3>{vip.nom}</h3>
              <p className="vips__prix">
                <Prix nom={vip.nom} euros={vip.euros} /> les 30 jours
              </p>
              <dl>
                {AVANTAGES.map(({ nom, valeurs }) => (
                  <div key={nom} data-vide={valeurs[i] === '—' || undefined}>
                    <dt>{nom}</dt>
                    <dd>{valeurs[i]}</dd>
                  </div>
                ))}
              </dl>
              <Ajouter article={vip} fort />
            </Rangee>
          ))}
        </ul>
        <div className="communs">
          <h2>Compris dans les trois</h2>
          <ul>
            {COMMUNS.map(({ trace, nom, texte }) => (
              <li key={nom}>
                <Trace trace={trace} taille={28} />
                <div>
                  <h3>{nom}</h3>
                  <p>{texte}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <Portes sauf="vip" />
      </section>
    </div>
  );
}
