import { getDocs } from './content';
import { dernieresModifications, type Version } from './historique';
import { typographie } from './rendu';

export type PageTouchee = { href: string; titre: string; page: string; categorie: string; libelle: string };
export type Entree = { commit: string; iso: string; jour: string; annee: string; heure: string; auteur: string; titre: string; pages: PageTouchee[] };

const enDate = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', ...options });
const JOUR = enDate({ day: '2-digit', month: '2-digit' });
const ANNEE = enDate({ year: 'numeric' });
const HEURE = enDate({ hour: '2-digit', minute: '2-digit' });

export const momentDe = (iso: string) => {
  const date = new Date(iso);
  return { jour: JOUR.format(date), annee: ANNEE.format(date), heure: HEURE.format(date) };
};

export const auteurDe = ({ auteur }: Version) => auteur ?? 'Équipe Story\u00a0V';

const ACTIONS = { creation: 'Nouvelle page', modification: 'Page modifiée', restauration: 'Version restaurée', retrait: 'Page retirée' } as const;

export const titreDe = ({ resume, action, restauree }: Version) =>
  resume ? typographie(resume) : action === 'restauration' && restauree ? `Version ${restauree} restaurée` : ACTIONS[action];

const titreDuLot = (versions: [Version, ...Version[]]) => {
  const [premiere] = versions;
  if (premiere.resume || versions.length === 1) return titreDe(premiere);
  return versions.every(({ action }) => action === 'creation') ? `${versions.length} nouvelles pages` : `${versions.length} pages modifiées`;
};

export const adresseHistorique = (href: string) => href.replace(/^\/wiki\//, '/historique/');

export const lireRegistre = (): Entree[] => {
  const rangs = new Map(getDocs('wiki').map(({ href }, rang) => [href, rang]));
  const rangDe = ({ href }: Version) => rangs.get(href) ?? rangs.size;
  return [...Map.groupBy(dernieresModifications(), ({ commit }) => commit).values()].map((lot) => {
    const versions = lot as [Version, ...Version[]];
    const [premiere] = versions;
    return {
      commit: premiere.commit,
      iso: premiere.date,
      ...momentDe(premiere.date),
      auteur: auteurDe(premiere),
      titre: titreDuLot(versions),
      pages: versions
        .sort((a, b) => rangDe(a) - rangDe(b))
        .map((version) => ({ href: `${adresseHistorique(version.href)}#v${version.numero}`, page: version.href, titre: typographie(version.titre), categorie: version.categorie, libelle: version.action === 'retrait' ? 'Retirée' : `Version ${version.numero}` })),
    };
  });
};
