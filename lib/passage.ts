import { animationsLancees } from './animations';

let enCours: ViewTransition | null = null;

export const passageAnime = () => Boolean(document.startViewTransition) && animationsLancees();

export const couperPassage = () => enCours?.skipTransition();

export const passer = (changer: () => void | Promise<void>) => {
  const passage = document.startViewTransition(changer);
  enCours = passage;
  passage.ready.catch(() => {});
  passage.finished.finally(() => {
    if (enCours === passage) enCours = null;
  });
};
