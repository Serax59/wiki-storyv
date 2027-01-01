import donnees from './membres.json';

type Palier = { nom: string; minimum: number; maximum?: number; phrase: string };

const { legal, illegal }: Record<'legal' | 'illegal', Palier[]> = donnees;

const net = (texte: string) => texte.replace(/[|<>*_`[\]\\]/g, '');

const nombre = ({ minimum, maximum }: Palier) => (!maximum ? `${minimum} minimum` : maximum === minimum ? `${minimum}` : `${minimum} à ${maximum}`);

const tableau = (titre: string, chef: string, paliers: Palier[]) => {
  const limite = paliers.some(({ maximum }) => maximum);
  return paliers.length
    ? [`| ${titre} | Membres${limite ? '' : ' minimum'}, ${chef} compris |`, '|---|---|', ...paliers.map((palier) => `| **${net(palier.nom)}**${palier.phrase ? `, ${net(palier.phrase)}` : ''} | ${limite ? nombre(palier) : palier.minimum} |`)].join('\n')
    : '';
};

const plusPetit = Math.min(...illegal.map(({ minimum }) => minimum));

export const MEMBRES = illegal.length && plusPetit > 1 ? `${plusPetit}\u00a0membres minimum` : 'un chef actif';

const JETONS: Record<string, string> = {
  membres: MEMBRES,
  paliersIllegal: tableau('Groupe', 'chef', illegal),
  paliersLegal: tableau('Entreprise', 'patron', legal),
};

export const remplir = (source: string) => source.replace(/\{\{(\w+)\}\}/g, (_, nom: string) => JETONS[nom] ?? '');
