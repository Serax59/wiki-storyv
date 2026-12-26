const CLE = 'storyv-animations';
const SIGNAL = 'storyv:animations';

export const animationsLancees = () => document.documentElement.dataset.anime === 'oui';

export const reglerAnimations = (oui: boolean) => {
  document.documentElement.dataset.anime = oui ? 'oui' : 'non';
  try {
    localStorage.setItem(CLE, oui ? 'oui' : 'non');
  } catch {}
  window.dispatchEvent(new Event(SIGNAL));
};

export const suivreAnimations = (suite: () => void) => {
  window.addEventListener(SIGNAL, suite);
  return () => window.removeEventListener(SIGNAL, suite);
};
