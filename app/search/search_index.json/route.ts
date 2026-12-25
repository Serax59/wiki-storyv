import { getDocs } from '@/lib/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

/** Index complet pour le bot Discord : une entrée par page et une par section (même format que l'ancien wiki). */
export function GET() {
  const docs = [...getDocs('wiki'), ...getDocs('guides'), ...getDocs('actualites')].flatMap((doc) => [
    { location: `${SITE.url}${doc.href}`, title: doc.title, text: doc.text },
    ...doc.sections.map((s) => ({ location: `${SITE.url}${doc.href}#${s.id}`, title: `${doc.title} › ${s.title}`, text: s.text })),
  ]);
  return Response.json({ config: { lang: ['fr'] }, docs });
}
