import { getDocs } from '@/lib/content';
import { photoDe } from '@/lib/site';
import { objetDe } from '@/lib/visuels';
import { BoutonRecherche } from './BoutonRecherche';

const RUBRIQUES = { wiki: '', guides: 'Guides', actualites: 'Actualités' };

export const OuvrirRecherche = () => (
  <BoutonRecherche
    pages={(['wiki', 'guides', 'actualites'] as const).flatMap((collection) =>
      getDocs(collection).map((doc) => ({ href: doc.href, objet: objetDe(photoDe(doc)) ?? 'livre', rubrique: RUBRIQUES[collection] || doc.category })),
    )}
  />
);
