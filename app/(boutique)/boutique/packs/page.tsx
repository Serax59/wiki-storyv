import { Ajouter, Prix } from '@/components/boutique/Offre';
import { Photo } from '@/components/boutique/Photo';
import { Portes } from '@/components/boutique/Portes';
import { Rangee } from '@/components/boutique/Reglages';
import { TeteRayon } from '@/components/boutique/TeteRayon';
import { PACKS } from '@/lib/boutique';
import { metaPage } from '@/lib/site';

export const metadata = metaPage({ titre: 'Packs, boutique', description: 'Quatre packs pour démarrer sur Story\u00a0V\u00a0: véhicule et équipement, avec une arme dans les packs Élite et Légende.', photo: 'accueil' });

export default function PagePacks() {
  return (
    <div data-camp="staff" className="rayon">
      <TeteRayon adresse="/boutique/packs/" titre="Packs" texte="Une voiture et de quoi tenir tes premières semaines." camp="staff" image="pack" />
      <section className="cadre rayon__corps">
        <h2 className="sr-only">Les quatre packs</h2>
        <ul className="packs">
          {PACKS.map((pack, i) => (
            <Rangee key={pack.nom} nom={pack.nom} className={pack.photos.length > 1 ? 'packs__duo' : undefined}>
              <div className="packs__photos">
                {pack.photos.map((photo) => (
                  <Photo key={photo} src={photo} alt={pack.nom} sizes={pack.photos.length > 1 ? '(min-width: 700px) 60vw, 110vw' : '(min-width: 700px) 58vw, 100vw'} priorite={i === 0} />
                ))}
              </div>
              <div className="packs__texte">
                <h3>{pack.nom.replace('Pack ', '')}</h3>
                <dl>
                  {pack.contenu.map(([nom, valeur]) => (
                    <div key={nom}>
                      <dt>{nom}</dt>
                      <dd>{valeur}</dd>
                    </div>
                  ))}
                </dl>
                <div className="packs__bas">
                  <Prix nom={pack.nom} euros={pack.euros} />
                  <Ajouter article={pack} fort />
                </div>
              </div>
            </Rangee>
          ))}
        </ul>
        <Portes sauf="packs" />
      </section>
    </div>
  );
}
