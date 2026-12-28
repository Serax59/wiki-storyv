import type { ReactNode } from 'react';
import { EnteteBoutique } from '@/components/boutique/EnteteBoutique';
import { Annonce } from '@/components/boutique/Reglages';
import { Lien } from '@/components/Lien';
import { Pied } from '@/components/Pied';
import { ONGLETS } from '@/lib/boutique';
import { SITE } from '@/lib/site';
import './boutique.css';

const GROUPES = [
  { titre: 'Boutique', liens: ONGLETS.slice(1) },
  { titre: 'Besoin d’aide', liens: [{ href: SITE.discord, label: 'Discord' }, { href: '/faq/', label: 'FAQ' }, { href: '/guides/', label: 'Guides' }, { href: '/wiki/reglement/general/', label: 'Règlement' }] },
];

export default function BoutiqueLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <EnteteBoutique />
      <main id="contenu" tabIndex={-1} className="boutique">
        {children}
        <Annonce />
      </main>
      <Pied groupes={GROUPES} note={<>Tebex est le revendeur officiel de cette boutique&nbsp;: il encaisse, facture et envoie le reçu. Story&nbsp;V n’est ni approuvé, ni sponsorisé, ni soutenu par Rockstar&nbsp;Games.</>}>
        <p>© 2026 {SITE.name}</p>
        <Lien href="/">Retour au site</Lien>
        <Lien href="/confidentialite/">Confidentialité</Lien>
      </Pied>
    </>
  );
}
