import { Caisse } from '@/components/boutique/Caisse';
import { TeteRayon } from '@/components/boutique/TeteRayon';
import { metaPage } from '@/lib/site';

export const metadata = {
  ...metaPage({ titre: 'Panier, boutique', description: 'Ton panier sur la boutique de Story\u00a0V.', photo: 'accueil' }),
  robots: { index: false },
};

export default function PagePanier() {
  return (
    <div data-camp="vert" className="rayon">
      <TeteRayon adresse="/boutique/panier/" titre="Panier" texte="Pour toi, ou pour faire un cadeau." camp="vert" image="panier" />
      <section className="cadre rayon__corps">
        <Caisse />
      </section>
    </div>
  );
}
