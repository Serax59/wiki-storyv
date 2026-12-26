import { appendFileSync, renameSync, statSync } from 'node:fs';

const TAILLE_MAX = 2 * 1024 * 1024;
const ARCHIVES = 5;

const taille = (fichier) => statSync(fichier, { throwIfNoEntry: false })?.size ?? 0;

const tourner = (fichier) => {
  if (taille(fichier) < TAILLE_MAX) return;
  for (let rang = ARCHIVES - 1; rang > 0; rang -= 1) {
    if (taille(`${fichier}.${rang}`)) renameSync(`${fichier}.${rang}`, `${fichier}.${rang + 1}`);
  }
  renameSync(fichier, `${fichier}.1`);
};

export const noter = (fichier, user, action, details = {}) => {
  const ligne = JSON.stringify({ date: new Date().toISOString(), action, id: user.id, pseudo: user.name, grade: user.level, ...details });
  if (!fichier) return void process.stdout.write(`${ligne}\n`);
  try {
    tourner(fichier);
    appendFileSync(fichier, `${ligne}\n`, { mode: 0o600 });
  } catch (error) {
    console.error(`Journal du staff impossible à écrire (${error.code})`);
    process.stdout.write(`${ligne}\n`);
  }
};
