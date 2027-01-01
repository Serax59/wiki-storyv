import { execFileSync } from 'node:child_process';
import { load } from 'js-yaml';
import { comparer, type Changement, type Texte } from './comparer';
import { remplir } from './membres';

export type Version = {
  id: string;
  commit: string;
  numero: number;
  date: string;
  auteur: string | null;
  resume: string | null;
  action: 'creation' | 'modification' | 'restauration' | 'retrait';
  restauree: number | null;
  href: string;
  titre: string;
  categorie: string;
  changements: Changement[];
};

const HEADER = /^\ufeff?---[ \t]*\r?\n(?:([\s\S]*?)\r?\n)?---[ \t]*(?:\r?\n|$)/;
const LIGNE = /^(Auteur|Action|Résumé|Version|Historique) : (.*)$/;
const ACTIONS = ['creation', 'modification', 'restauration', 'retrait'] as const;
const DEDUITES: Record<string, Version['action']> = { A: 'creation', D: 'retrait' };

const git = (args: string[], input?: string) =>
  execFileSync('git', args, { input, maxBuffer: 512 * 1024 * 1024, stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });

const adresseDe = (chemin: string) => {
  const slug = chemin.slice('content/wiki/'.length, -'.md'.length).split('/').filter((partie) => partie !== 'index');
  return slug.length ? `/wiki/${slug.join('/')}/` : null;
};

const lireCles = (message: string) => {
  const cles = new Map<string, string>();
  for (const ligne of message.split('\n').slice(1)) {
    const [, cle, valeur] = LIGNE.exec(ligne.trimEnd()) ?? [];
    if (cle && !cles.has(cle)) cles.set(cle, valeur!.trim());
  }
  return cles;
};

const lireObjets = (noms: string[]) => {
  const sortie = git(['cat-file', '--batch'], `${noms.join('\n')}\n`);
  let position = 0;
  return noms.map(() => {
    const finEntete = sortie.indexOf(10, position);
    const taille = /^\S+ blob (\d+)$/.exec(sortie.toString('utf8', position, finEntete))?.[1];
    position = finEntete + 1;
    if (taille === undefined) return null;
    const contenu = sortie.toString('utf8', position, position + Number(taille));
    position += Number(taille) + 1;
    return contenu;
  });
};

const enTexte = (valeur: unknown) => (typeof valeur === 'string' || typeof valeur === 'number' ? String(valeur).replace(/\s+/g, ' ').trim() : '');

const lireTexte = (brut: string | null, href: string): Texte | null => {
  if (brut === null) return null;
  const source = remplir(brut);
  const entete = HEADER.exec(source);
  let data: Record<string, unknown> = {};
  try {
    const lu = load(entete?.[1] || '{}', { maxAliases: 0 });
    if (typeof lu === 'object' && lu !== null) data = lu as Record<string, unknown>;
  } catch {}
  const nom = href.split('/').at(-2)!.replace(/-/g, ' ');
  return {
    title: enTexte(data.title) || `${nom.charAt(0).toUpperCase()}${nom.slice(1)}`,
    card: enTexte(data.card),
    description: enTexte(data.description),
    category: enTexte(data.category),
    essentiel: [data.essentiel].flat().map(enTexte).filter(Boolean),
    body: (entete ? source.slice(entete[0].length) : source).replace(/\r\n?/g, '\n').trim(),
  };
};

const lireHistorique = (): Version[] => {
  if (git(['rev-parse', '--is-shallow-repository']).toString().trim() !== 'false') return [];
  const journal = git(['-c', 'core.quotepath=off', 'log', '--topo-order', '--reverse', '--no-renames', '--name-status', '--relative', '--format=%x01%H%x00%cI%x00%B%x00', '--', 'content/wiki'])
    .toString('utf8')
    .split('\u0001')
    .slice(1);
  const entrees = journal.flatMap((bloc) => {
    const [commit = '', date = '', message = '', fichiers = ''] = bloc.split('\u0000');
    const cles = lireCles(message);
    if (cles.get('Historique') === 'non') return [];
    return fichiers
      .split('\n')
      .map((ligne) => ligne.split('\t'))
      .flatMap(([statut, chemin]) => {
        const href = chemin?.endsWith('.md') ? adresseDe(chemin) : null;
        return href ? [{ commit, date, cles, statut: statut!, chemin: chemin!, href }] : [];
      });
  });
  if (!entrees.length) return [];
  const objets = lireObjets(entrees.flatMap(({ commit, chemin }) => [`${commit}^:./${chemin}`, `${commit}:./${chemin}`]));
  const numeros = new Map<string, Map<string, number>>();
  return entrees
    .map(({ commit, date, cles, statut, href }, rang): Version => {
      const avant = lireTexte(objets[2 * rang]!, href);
      const apres = lireTexte(objets[2 * rang + 1]!, href);
      const connus = numeros.get(href) ?? new Map<string, number>();
      numeros.set(href, connus);
      const numero = connus.size + 1;
      connus.set(commit, numero);
      const action = ACTIONS.find((nom) => nom === cles.get('Action')) ?? DEDUITES[statut] ?? 'modification';
      const texte = apres ?? avant;
      return {
        id: commit.slice(0, 7),
        commit,
        numero,
        date,
        auteur: cles.get('Auteur') || null,
        resume: cles.get('Résumé') || null,
        action,
        restauree: connus.get(cles.get('Version') ?? '') ?? null,
        href,
        titre: texte?.title ?? '',
        categorie: texte?.category ?? '',
        changements: comparer(avant, apres),
      };
    })
    .reverse();
};

let cache: Version[] | null = null;

const toutes = () => {
  if (!cache) {
    try {
      cache = lireHistorique();
    } catch {
      cache = [];
    }
  }
  return cache;
};

export const historiqueDe = (href: string) => toutes().filter((version) => version.href === href);

export const dernieresModifications = (nombre?: number) => toutes().slice(0, nombre);
