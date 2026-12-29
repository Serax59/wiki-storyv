export type Camp = 'vert' | 'illegal' | 'services' | 'secours' | 'guides' | 'actualites' | 'staff' | 'faq' | 'quiz';

export const TEINTES: Record<Camp, string> = {
  vert: '',
  illegal: '-rouge',
  services: '-bleu',
  secours: '-turquoise',
  guides: '-jaune',
  actualites: '-orange',
  staff: '-turquoise',
  faq: '-violet',
  quiz: '-rose',
};

const ZONES: [RegExp, Camp][] = [
  [/^\/wiki\/(?:reglement\/)?illegal\/|^\/wiki\/reglement\/(?:braquages|gangs|poursuites|fusillades|trafics)\//, 'illegal'],
  [/^\/wiki\/(?:services-publics|reglement\/(?:lois-justice|police))\//, 'services'],
  [/^\/wiki\/reglement\/ems\//, 'secours'],
  [/^\/guides\//, 'guides'],
  [/^\/actualites\//, 'actualites'],
  [/^\/(?:recrutements|staff)\//, 'staff'],
  [/^\/faq\//, 'faq'],
  [/^\/quiz\//, 'quiz'],
  [/^\/boutique\/vip\//, 'guides'],
  [/^\/boutique\/packs\//, 'staff'],
  [/^\/boutique\/vehicules\//, 'actualites'],
  [/^\/boutique\/armes\//, 'illegal'],
  [/^\/boutique\/objets\//, 'faq'],
];

export const campDe = (href: string): Camp => ZONES.find(([zone]) => zone.test(href))?.[1] ?? 'vert';
