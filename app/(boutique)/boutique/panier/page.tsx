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
      <TeteRayon titre="Panier" texte="Vérifie ta commande, entre ton ID, paie." camp="vert" />
      <section className="cadre rayon__corps">
        <Caisse />
      </section>
    </div>
  );
}
