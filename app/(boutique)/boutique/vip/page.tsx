import { Ajouter, Prix } from '@/components/boutique/Offre';
import { Photo } from '@/components/boutique/Photo';
import { TeteRayon } from '@/components/boutique/TeteRayon';
import { AVANTAGES, VIP } from '@/lib/boutique';
import { metaPage } from '@/lib/site';

export const metadata = {
  ...metaPage({ titre: 'VIP, boutique', description: 'VIP, VIP+ et MVP\u00a0: les trois grades de Story\u00a0V et tous leurs avantages.', photo: 'accueil' }),
  robots: { index: false },
};

export default function PageVip() {
  return (
    <div data-camp="guides" className="rayon">
      <TeteRayon titre="VIP" texte="Trente jours par achat, sans abonnement." camp="guides" />
      <section className="cadre rayon__corps">
        <h2 className="sr-only">Les trois VIP</h2>
        <ul className="vips">
          {VIP.map((vip, i) => (
            <li key={vip.nom}>
              <Photo src={vip.photos[0]} priorite />
              <h3>{vip.nom}</h3>
              <p className="vips__prix">
                <Prix euros={vip.euros} /> les 30 jours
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
            </li>
          ))}
        </ul>
        <p className="vips__commun">Dans les trois&nbsp;: mode drift, musique en voiture et BoomBox partout, revente en un clic, voiture propre à chaque sortie de garage.</p>
      </section>
    </div>
  );
}
