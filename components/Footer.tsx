import { SITE } from '@/lib/site';
import { panelUrl } from '@/lib/staff/api';
import { Lien } from './Lien';
import { Pied } from './Pied';

const GROUPES = [
  { titre: 'Serveur', liens: [{ href: '/wiki/', label: 'Wiki' }, { href: '/actualites/', label: 'Actualités' }, { href: '/recrutements/', label: 'Recrutements' }, { href: '/quiz/', label: 'Quiz' }, { href: '/boutique/', label: 'Boutique' }] },
  { titre: 'Besoin d’aide', liens: [{ href: SITE.discord, label: 'Discord' }, { href: '/faq/', label: 'FAQ' }, { href: '/guides/', label: 'Guides' }, { href: '/wiki/reglement/general/', label: 'Règlement' }] },
];

export const Footer = () => (
  <Pied groupes={GROUPES} note={<>{SITE.name} n’est ni approuvé, ni sponsorisé, ni soutenu par Rockstar&nbsp;Games.</>}>
    <p>© 2026 {SITE.name}</p>
    <Lien href="/historique/">Modifications du règlement</Lien>
    <Lien href="/confidentialite/">Confidentialité</Lien>
    <a href={panelUrl}>Espace staff</a>
  </Pied>
);
