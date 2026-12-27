import { withBase } from './site';

export const POSTES = [
  {
    slug: 'moderation-ig',
    nom: 'Modération IG',
    accroche: 'Tu veilles sur les scènes en ville, sans jamais prendre la place des joueurs.',
    missions: [
      ['Intervenir', 'Tu réponds aux signalements envoyés avec /report et tu poses les bonnes questions.'],
      ['Vérifier', 'Tu croises les versions, les logs et les vidéos avant de décider.'],
      ['Expliquer', 'Tu dis quelle règle s’applique, avec les mêmes mots pour tout le monde.'],
    ],
  },
  {
    slug: 'moderation-discord',
    nom: 'Modération Discord',
    accroche: 'Tu accueilles, tu orientes et tu gardes les salons agréables à lire.',
    missions: [
      ['Accueillir', 'Tu aides les nouveaux à trouver leur chemin, du règlement à leur première connexion.'],
      ['Modérer', 'Tu fais respecter les règles des salons écrits et vocaux, avec calme.'],
      ['Répondre', 'Tu suis les tickets jusqu’au bout et tu passes le relais quand il le faut.'],
    ],
  },
] as const;

export type Poste = (typeof POSTES)[number]['slug'];

const PANNE = 'Le formulaire ne répond pas. Réessaie dans un instant.';

export class Refus extends Error {
  constructor(message: string, readonly statut = 0) {
    super(message);
  }
}

export const demander = async <T,>(route = '', corps?: object): Promise<T> => {
  const options = corps && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(corps) };
  const reponse = await fetch(withBase(`/api/recrutement${route}`), { cache: 'no-store', signal: AbortSignal.timeout(20_000), ...options }).catch(() => {
    throw new Refus(PANNE);
  });
  const contenu = await reponse.json().catch(() => null);
  if (!reponse.ok || !contenu) throw new Refus(contenu?.erreur ?? PANNE, reponse.status);
  return contenu;
};

export const lireOuverts = async () => (await demander<{ ouverts: string[] }>()).ouverts;
