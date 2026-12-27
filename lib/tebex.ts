import { JETON_TEBEX } from './boutique';
import type { Ligne } from './panier';

const API = 'https://headless.tebex.io/api';
const ACHAT = 'storyv-achat';
export const VARIABLE = 'id_boutique';

type Panier = { ident: string; links: { checkout?: string } };
export type Paquet = { id: number; name: string; total_price: number; currency: string };

const appeler = async <T>(chemin: string, corps?: object): Promise<T> => {
  const reponse = await fetch(`${API}${chemin}`, corps && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) });
  if (!reponse.ok) throw new Error(`Tebex ${reponse.status}`);
  return reponse.json() as Promise<T>;
};

const cle = (nom: string) => nom.replace(/\s+/g, ' ').trim().toLowerCase();

let lecture: Promise<Map<string, Paquet>> | undefined;

const lireCatalogue = async () => {
  const { data } = await appeler<{ data: { packages?: Paquet[] }[] }>(`/accounts/${JETON_TEBEX}/categories?includePackages=1`);
  return new Map(data.flatMap(({ packages = [] }) => packages.map((paquet) => [cle(paquet.name), paquet] as const)));
};

export const chercherPaquet = async (nom: string) => {
  lecture ??= lireCatalogue().catch((erreur) => {
    lecture = undefined;
    throw erreur;
  });
  return (await lecture).get(cle(nom));
};

const partir = (adresse: string | undefined) => {
  if (!adresse?.startsWith('https://')) throw new Error('Adresse absente');
  location.assign(adresse);
};

const ici = (parametres = '') => `${location.origin}${location.pathname}${parametres}`;

export const commander = async (lignes: Ligne[], identifiant: string, cadeau: boolean) => {
  const articles = await Promise.all(lignes.map(async ({ nom, quantite }) => [(await chercherPaquet(nom))?.id, quantite] as const));
  if (articles.some(([id]) => !id)) throw new Error('Article absent de Tebex');
  const { data } = await appeler<{ data: Panier }>(`/accounts/${JETON_TEBEX}/baskets`, { complete_url: ici(cadeau ? '?merci=cadeau' : '?merci=1'), cancel_url: ici(), complete_auto_redirect: true });
  sessionStorage.setItem(ACHAT, JSON.stringify({ panier: data.ident, articles, identifiant }));
  const connexions = await appeler<{ url: string }[]>(`/accounts/${JETON_TEBEX}/baskets/${data.ident}/auth?returnUrl=${encodeURIComponent(ici('?retour=1'))}`);
  partir(connexions[0]?.url);
};

export const payer = async () => {
  const achat = sessionStorage.getItem(ACHAT);
  sessionStorage.removeItem(ACHAT);
  if (!achat) throw new Error('Panier inconnu');
  const { panier, articles, identifiant } = JSON.parse(achat) as { panier: string; articles: [number, number][]; identifiant: string };
  for (const [article, quantite] of articles) {
    await appeler(`/baskets/${encodeURIComponent(panier)}/packages`, { package_id: article, quantity: quantite, variable_data: { [VARIABLE]: identifiant } });
  }
  const { data } = await appeler<{ data: Panier }>(`/accounts/${JETON_TEBEX}/baskets/${encodeURIComponent(panier)}`);
  partir(data.links.checkout);
};
