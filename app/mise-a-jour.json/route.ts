import { dernieresModifications } from '@/lib/historique';

export const dynamic = 'force-static';

export function GET() {
  const instants = dernieresModifications()
    .filter(({ href }) => href.startsWith('/wiki/reglement/'))
    .map(({ date }) => Date.parse(date));
  return Response.json({ reglement: instants.length ? new Date(Math.max(...instants)).toISOString() : null });
}
