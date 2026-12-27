import type { Camp } from './camp';

export const JETON_TEBEX = process.env.NEXT_PUBLIC_TEBEX ?? '';

export type Article = { nom: string; euros: number; photos: string[]; marque?: string; detail?: string; limite?: boolean; nouveau?: boolean; multiple?: boolean; bientot?: boolean };
export type Rayon = { id: string; titre: string; menu: string; texte: string; livraison: string; camp: Camp; articles: Article[] };

const photos = (liste: string) => liste.split(' ').map((photo) => `/images/boutique/photos/${photo}-1280.avif`);
const locale = (nom: string) => [`/images/boutique/${nom}.png`];
export const rendu = (nom: string) => `/images/boutique/rendus/${nom}.avif`;

export const enCoins = (euros: number) => `${new Intl.NumberFormat('fr-FR').format(Math.round(euros * 100))}\u00a0coins`;
export const enEuros = (montant: number, devise = 'EUR') =>
  new Intl.NumberFormat('fr-FR', { style: 'currency', currency: devise, minimumFractionDigits: Number.isInteger(montant) ? 0 : 2 }).format(montant);

export const VIP: Article[] = [
  { nom: 'VIP Mini', euros: 10, photos: [rendu('couronne1')] },
  { nom: 'VIP Classique', euros: 20, photos: [rendu('couronne2')] },
  { nom: 'VIP Prestige', euros: 35, photos: [rendu('couronne3')] },
];

export const AVANTAGES: { nom: string; valeurs: [string, string, string]; fort?: boolean }[] = [
  { nom: 'Salaire', valeurs: ['+15\u00a0%', '+25\u00a0%', '+50\u00a0%'], fort: true },
  { nom: 'Jetons AFK', valeurs: ['×2', '×3', '×4'], fort: true },
  { nom: 'Inventaire', valeurs: ['—', '+25\u00a0kg', '+35\u00a0kg'], fort: true },
  { nom: 'Véhicules exclusifs', valeurs: ['—', '20', '40'], fort: true },
  { nom: 'Attente entre deux nitros', valeurs: ['10\u00a0min', '5\u00a0min', '3\u00a0min'], fort: true },
  { nom: 'Props temporaires', valeurs: ['10', '20', '30'], fort: true },
  { nom: 'Fourrière et concessionnaires, hors véhicules exclusifs', valeurs: ['—', '−10\u00a0%', '−20\u00a0%'] },
  { nom: 'Offert à chaque achat', valeurs: ['1 ticket de custom', '1 ticket de custom et 5 nitros', '1 ticket de custom, 5 nitros et un boost ×2 d’un jour'] },
  { nom: 'Reports et demandes BDA prioritaires', valeurs: ['—', '—', 'Oui'] },
  { nom: 'Réanimation depuis le coma', valeurs: ['—', '—', 'Toutes les 4\u00a0h'] },
];

export const PACKS: (Article & { contenu: [string, string][] })[] = [
  {
    nom: 'Pack Ascension',
    euros: 15,
    photos: photos('pack-ascension-1'),
    contenu: [['BF Club R Sport', 'Véhicule'], ['Munitions .45', '×250'], ['Kit de réparation', '×5'], ['Ticket de custom', '×1'], ['Eau et sandwichs', '×50']],
  },
  {
    nom: 'Pack Domination',
    euros: 37,
    photos: photos('pack-domination-1'),
    contenu: [['Tailgater Hycade', 'Véhicule'], ['Munitions 9 mm', '×250'], ['Kevlar', '×1'], ['Plaque de kevlar', '×5'], ['Kit de réparation', '×10'], ['Ticket de custom', '×1']],
  },
  {
    nom: 'Pack Élite',
    euros: 55,
    photos: photos('pack-elite-1'),
    contenu: [['Sentinel Hycade', 'Véhicule'], ['Tec-9 M', 'Arme permanente'], ['Munitions 9 mm', '×250'], ['Kevlar', '×1'], ['Plaque de kevlar', '×10'], ['Kit de réparation', '×15'], ['Ticket de custom', '×1']],
  },
  {
    nom: 'Pack Légende',
    euros: 92,
    photos: photos('pack-legende-1 pack-legende-2'),
    contenu: [['Schneider STR X', 'Véhicule'], ['Pegassi Toros Venuum', 'Véhicule'], ['Scar SC', 'Arme permanente'], ['Munitions 7,62 mm', '×250'], ['Nitro', '×5'], ['Kit de réparation', '×20'], ['Ticket de custom', '×2']],
  },
];

export const RAYONS: Rayon[] = [
  {
    id: 'vehicules',
    titre: 'Véhicules',
    menu: 'Véhicules',
    texte: 'Des modèles introuvables au concessionnaire.',
    livraison: 'Livré dans ton garage. Il est à toi pour de bon.',
    camp: 'actualites',
    articles: [
      { nom: 'BF Club 8R', marque: 'BF', euros: 25, nouveau: true, photos: photos('bf-club-8r-1 bf-club-8r-2 bf-club-8r-3 bf-club-8r-4') },
      { nom: 'Obey Omnis SR7', marque: 'Obey', euros: 42, nouveau: true, photos: photos('obey-omnis-sr7-1 obey-omnis-sr7-2 obey-omnis-sr7-3 obey-omnis-sr7-4') },
      { nom: 'Benefactor Schneider STR', marque: 'Benefactor', euros: 27, nouveau: true, photos: photos('benefactor-schneider-str-1 benefactor-schneider-str-2 benefactor-schneider-str-3 benefactor-schneider-str-4') },
      { nom: 'Obey SR8', marque: 'Obey', euros: 35, nouveau: true, photos: photos('obey-sr8-1 obey-sr8-2 obey-sr8-3 obey-sr8-4') },
      { nom: 'Pegassi Tempesta Hycade', marque: 'Pegassi', euros: 50, photos: photos('pegassi-tempesta-hycade-1 pegassi-tempesta-hycade-2 pegassi-tempesta-hycade-3 pegassi-tempesta-hycade-4') },
      { nom: 'Benefactor Dubsta Monolith', marque: 'Benefactor', euros: 40, limite: true, photos: photos('benefactor-dubsta-monolith-1 benefactor-dubsta-monolith-2 benefactor-dubsta-monolith-3 benefactor-dubsta-monolith-4') },
      { nom: 'Maibatsu Dawn', marque: 'Maibatsu', euros: 45, limite: true, photos: photos('maibatsu-dawn-1 maibatsu-dawn-2 maibatsu-dawn-3') },
      { nom: 'Benefactor XLS STR', marque: 'Benefactor', euros: 35, photos: photos('benefactor-xls-str-1 benefactor-xls-str-2') },
      { nom: 'Benefactor Schlagen GTR', marque: 'Benefactor', euros: 32, photos: photos('benefactor-schlagen-gtr-1 benefactor-schlagen-gtr-2 benefactor-schlagen-gtr-3 benefactor-schlagen-gtr-4') },
      { nom: 'Elegy X Venuum', marque: 'Autres', euros: 30, photos: photos('elegy-x-venuum-1 elegy-x-venuum-2 elegy-x-venuum-3 elegy-x-venuum-4') },
      { nom: 'Benefactor STR Coupe', marque: 'Benefactor', euros: 29, photos: photos('benefactor-str-coupe-1 benefactor-str-coupe-2 benefactor-str-coupe-3 benefactor-str-coupe-4') },
      { nom: 'BF Cazador TCR', marque: 'BF', euros: 22, photos: photos('bf-cazador-tcr-1 bf-cazador-tcr-2 bf-cazador-tcr-3 bf-cazador-tcr-4') },
      { nom: 'BF Taurion', marque: 'BF', euros: 20, photos: photos('bf-taurion-1 bf-taurion-2 bf-taurion-3 bf-taurion-4') },
      { nom: 'BF Trager Speed', marque: 'BF', euros: 18, photos: photos('bf-trager-speed-1 bf-trager-speed-2 bf-trager-speed-3 bf-trager-speed-4') },
      { nom: 'Var X Custom', marque: 'Autres', euros: 15, photos: photos('var-x-custom-1 var-x-custom-2 var-x-custom-3 var-x-custom-4') },
      { nom: 'Dinka Verus Regen', marque: 'Autres', euros: 10, photos: photos('dinka-verus-regen-1 dinka-verus-regen-2 dinka-verus-regen-3 dinka-verus-regen-4') },
    ],
  },
  {
    id: 'armes',
    titre: 'Armes',
    menu: 'Armes',
    texte: 'Permanentes. Le règlement s’applique quand même\u00a0: une arme se sort pour une raison.',
    livraison: 'Livrée dans ton inventaire. Elle est permanente.',
    camp: 'illegal',
    articles: [
      { nom: 'Grau 5.56', euros: 60, nouveau: true, photos: photos('arme-grau-5-56-1') },
      { nom: 'Uzi LS', euros: 40, limite: true, photos: photos('arme-uzi-ls-1') },
      { nom: 'MCX', euros: 60, photos: photos('arme-mcx-1') },
      { nom: 'Tec-9 M', euros: 40, photos: photos('arme-tec-9-m-1') },
      { nom: 'Revolver Dragon', euros: 30, photos: photos('arme-revolver-dragon-1') },
      { nom: 'Caveira', euros: 20, photos: photos('arme-caveira-1') },
      { nom: 'Marteau Doré', euros: 5, photos: photos('arme-marteau-dore-1') },
      { nom: 'Massue Barbelée', euros: 5, photos: photos('arme-massue-barbelee-1') },
    ],
  },
  {
    id: 'objets',
    titre: 'Objets',
    menu: 'Objets',
    texte: 'De quoi réparer, équiper et personnaliser.',
    livraison: 'Livré en jeu, sur ton compte.',
    camp: 'faq',
    articles: [
      { nom: 'Kits de réparation', euros: 4, detail: 'Par 10', multiple: true, photos: locale('repair-kit') },
      { nom: 'Nitros', euros: 5, detail: 'Par 5', multiple: true, photos: locale('nitro') },
      { nom: 'Plaques de kevlar', euros: 5, detail: 'Par 5', multiple: true, photos: locale('kevlar-plate') },
      { nom: 'Ticket de custom', euros: 8, detail: 'Personnalisation complète', multiple: true, photos: locale('custom-ticket') },
      { nom: 'Boost ×2', euros: 5, detail: 'Récoltes doublées, 7 jours', photos: [rendu('boost2')] },
      { nom: 'Boost ×3', euros: 8, detail: 'Récoltes triplées, 7 jours', photos: [rendu('boost3')] },
      { nom: 'Boost ×5', euros: 15, detail: 'Récoltes par cinq, 7 jours', photos: [rendu('boost5')] },
      { nom: 'Slot personnage', euros: 15, detail: 'Un deuxième personnage', photos: [rendu('slot')] },
    ],
  },
];

export const ARTICLES: Article[] = [...VIP, ...PACKS, ...RAYONS.flatMap(({ articles }) => articles)];
export const articleDe = (nom: string) => ARTICLES.find((article) => article.nom === nom);

export const ONGLETS = [
  { href: '/boutique/', label: 'Accueil' },
  { href: '/boutique/vip/', label: 'VIP' },
  { href: '/boutique/packs/', label: 'Packs' },
  ...RAYONS.map(({ id, menu }) => ({ href: `/boutique/${id}/`, label: menu })),
];
