const FENETRE_MS = 60_000;
const passages = new Map();
setInterval(() => passages.clear(), FENETRE_MS).unref();

export const tropDeDemandes = (cle, limite) => {
  const total = (passages.get(cle) ?? 0) + 1;
  passages.set(cle, total);
  return total > limite;
};

const reseau = (ip) => {
  const v4 = ip.match(/(?:\d+\.){3}\d+$/);
  if (v4) return v4[0];
  const [debut, fin] = ip.split('%')[0].split('::');
  const groupes = debut ? debut.split(':') : [];
  const suite = fin ? fin.split(':') : [];
  while (groupes.length + suite.length < 8) groupes.push('0');
  return [...groupes, ...suite].slice(0, 3).join(':');
};

export const visiteur = (req) => reseau(req.headers['x-forwarded-for']?.split(',').at(-1).trim() || req.socket.remoteAddress || '');
