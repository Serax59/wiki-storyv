import { staffApi } from './api';

const CLE = 'storyv-admin';

export const retenirAcces = (oui: boolean) => {
  try {
    if (oui) localStorage.setItem(CLE, '1');
    else localStorage.removeItem(CLE);
  } catch {
    return;
  }
};

const estRetenu = () => {
  try {
    return localStorage.getItem(CLE) !== null;
  } catch {
    return false;
  }
};

let enCours: Promise<boolean> | null = null;

export const verifierAcces = () => {
  if (!estRetenu()) return Promise.resolve(false);
  enCours ??= staffApi.etat().then(({ ouvert, connecte }) => {
    if (ouvert && !connecte) retenirAcces(false);
    return connecte;
  });
  return enCours;
};
