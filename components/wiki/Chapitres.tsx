import { campDe } from '@/lib/camp';
import type { Doc } from '@/lib/content';
import { getVolets, nomCourt } from '@/lib/volets';
import { Plan } from './Plan';

export const Chapitres = ({ page }: { page: Doc }) => (
  <Plan
    key={page.href}
    page={page.href}
    groupes={getVolets().map(({ titre, pages }) => ({
      titre,
      camp: campDe(pages[0].href),
      pages: pages.map((autre) => ({ href: autre.href, nom: nomCourt(autre), camp: campDe(autre.href) })),
    }))}
  />
);
