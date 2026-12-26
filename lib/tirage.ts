import type { QuestionQuiz } from './quiz';

const CLE = 'storyv-quiz';

const melanger = <T,>(liste: T[]) => {
  const jeu = [...liste];
  for (let i = jeu.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [jeu[i], jeu[j]] = [jeu[j]!, jeu[i]!];
  }
  return jeu;
};

const lireVues = (): number[] => {
  try {
    const vues = JSON.parse(localStorage.getItem(CLE) ?? '[]');
    return Array.isArray(vues) ? vues : [];
  } catch {
    return [];
  }
};

export const tirer = (questions: QuestionQuiz[], manche: number): QuestionQuiz[] => {
  const vues = lireVues();
  const rangs = questions.map((_, i) => i);
  const neuves = melanger(rangs.filter((i) => !vues.includes(i)));
  const revues = melanger(rangs.filter((i) => vues.includes(i)));
  const tirees = melanger([...neuves, ...revues].slice(0, manche));
  try {
    localStorage.setItem(CLE, JSON.stringify(neuves.length > manche ? [...vues, ...tirees] : tirees));
  } catch {}
  return tirees.map((i) => {
    const question = questions[i]!;
    const ordre = melanger(question.choix.map((_, rang) => rang));
    return { ...question, choix: ordre.map((rang) => question.choix[rang]!), bonne: ordre.indexOf(question.bonne) };
  });
};
