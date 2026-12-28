import { PACKS, RAYONS, VIP } from '@/lib/boutique';

export const dynamic = 'force-static';

export function GET() {
  const groupes = [{ titre: 'VIP', articles: VIP }, { titre: 'Packs', articles: PACKS }, ...RAYONS];
  return Response.json(groupes.flatMap(({ titre, articles }) => articles.map(({ nom, euros }) => ({ nom, rayon: titre, coins: Math.round(euros * 100) }))));
}
