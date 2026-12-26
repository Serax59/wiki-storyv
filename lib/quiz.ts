import { getDocs } from './content';
import { typographie } from './rendu';
import { SITUATIONS } from './situations';
import type { Objet } from './visuels';

export type QuestionQuiz = { situation: string; choix: string[]; bonne: number; regle: string; source: string; href: string; objet: Objet };

export const MANCHE = 10;

const lettres = (texte: string) => texte.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

export const getQuiz = (): QuestionQuiz[] =>
  SITUATIONS.flatMap(({ situation, choix, page, ancre, regle, objet }) => {
    const doc = getDocs('wiki').find(({ href }) => href === page);
    const section = doc?.sections.find(({ id }) => id === ancre);
    if (!doc || !section || !lettres([...doc.essentiel, section.text].join(' ')).includes(lettres(regle))) return [];
    return [{
      situation: typographie(situation),
      choix: choix.map(typographie),
      bonne: 0,
      regle: typographie(regle.charAt(0).toUpperCase() + regle.slice(1)),
      source: `${doc.title}, ${section.title}`,
      href: `${page}#${ancre}`,
      objet,
    }];
  });
