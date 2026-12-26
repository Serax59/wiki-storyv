import { getDocs } from '@/lib/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

export function GET() {
  const docs = [...getDocs('wiki'), ...getDocs('guides'), ...getDocs('actualites')].flatMap((doc) => [
    { location: `${SITE.url}${doc.href}`, title: doc.plainTitle, text: doc.text },
    ...doc.sections.map((s) => ({ location: `${SITE.url}${doc.href}#${s.id}`, title: `${doc.plainTitle} › ${s.plainTitle}`, text: s.text })),
  ]);
  return Response.json({ config: { lang: ['fr'] }, docs });
}
