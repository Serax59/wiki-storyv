import donnees from './membres.json';

type Palier = { nom: string; minimum: number; phrase: string };

const { legal, illegal }: Record<'legal' | 'illegal', Palier[]> = donnees;

const net = (texte: string) => texte.replace(/[|<>*_`[\]\\]/g, '');

const tableau = (titre: string, chef: string, paliers: Palier[]) =>
  paliers.length
    ? [`| ${titre} | Membres minimum, ${chef} compris |`, '|---|---|', ...paliers.map(({ nom, minimum, phrase }) => `| **${net(nom)}**${phrase ? `, ${net(phrase)}` : ''} | ${minimum} |`)].join('\n')
    : '';

const plusPetit = Math.min(...illegal.map(({ minimum }) => minimum));

export const MEMBRES = illegal.length && plusPetit > 1 ? `${plusPetit}\u00a0membres minimum` : 'un chef actif';

const JETONS: Record<string, string> = {
  membres: MEMBRES,
  paliersIllegal: tableau('Groupe', 'chef', illegal),
  paliersLegal: tableau('Entreprise', 'patron', legal),
};

export const remplir = (source: string) => source.replace(/\{\{(\w+)\}\}/g, (_, nom: string) => JETONS[nom] ?? '');
