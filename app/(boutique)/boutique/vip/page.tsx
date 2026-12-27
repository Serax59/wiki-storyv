import { Ajouter, Prix } from '@/components/boutique/Offre';
import { TeteRayon } from '@/components/boutique/TeteRayon';
import { AVANTAGES, VIP } from '@/lib/boutique';
import { metaPage, withBase } from '@/lib/site';

export const metadata = {
  ...metaPage({ titre: 'VIP, boutique', description: 'Les trois VIP de Story\u00a0V, comparés.', photo: 'accueil' }),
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
              <img className="vips__couronne" src={withBase(vip.photos[0]!)} alt="" width={640} height={480} decoding="async" />
              <h3>{vip.nom.replace('VIP ', '')}</h3>
              <p className="vips__prix">
                <Prix nom={vip.nom} euros={vip.euros} /> les 30 jours
              </p>
              <dl>
                {AVANTAGES.filter(({ fort }) => fort).map(({ nom, valeurs }) => (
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
        <h2 className="vips__titre">Tout comparer</h2>
        <div className="vip">
          <table aria-label="Comparer les VIP">
            <thead>
              <tr>
                <td />
                {VIP.map(({ nom }) => (
                  <th key={nom} scope="col">
                    {nom.replace('VIP ', '')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {AVANTAGES.map(({ nom, valeurs }) => (
                <tr key={nom}>
                  <th scope="row">{nom}</th>
                  {valeurs.map((valeur, i) => (
                    <td key={i} data-vide={valeur === '—' || undefined}>
                      {valeur}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
