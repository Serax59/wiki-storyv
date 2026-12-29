import { ONGLETS } from '@/lib/boutique';
import { getDocs } from '@/lib/content';
import { POSTES } from '@/lib/postes';
import { NAV } from '@/lib/site';
import { getVolets } from '@/lib/volets';

export const dynamic = 'force-static';

export function GET() {
  return Response.json([
    ...NAV.map(({ href, label }) => [href, label, label]),
    ...getVolets().flatMap(({ titre, pages }) => pages.map(({ href, plainTitle }) => [href, plainTitle, titre])),
    ...getDocs('guides').map(({ href, plainTitle }) => [href, plainTitle, 'Guides']),
    ...getDocs('actualites').map(({ href, plainTitle }) => [href, plainTitle, 'Actualités']),
    ...POSTES.map(({ slug, nom }) => [`/recrutements/${slug}/`, nom, 'Recrutements']),
    ...ONGLETS.map(({ href, label }) => [href, label, 'Boutique']),
    ['/boutique/panier/', 'Panier', 'Boutique'],
    ['/quiz/', 'Quiz', 'Quiz'],
    ['/historique/', 'Historique du wiki', 'Wiki'],
    ['/confidentialite/', 'Confidentialité', 'Confidentialité'],
  ]);
}
