import type { ReactNode } from 'react';
import { EnteteBoutique } from '@/components/boutique/EnteteBoutique';
import { Lien } from '@/components/Lien';
import { Vague } from '@/components/Vague';
import { ONGLETS } from '@/lib/boutique';
import { SITE } from '@/lib/site';
import './boutique.css';

const COLONNES = [
  { titre: 'Boutique', liens: ONGLETS.slice(1) },
  { titre: 'Besoin d’aide', liens: [{ href: SITE.discord, label: 'Discord' }, { href: '/faq/', label: 'FAQ' }, { href: '/guides/', label: 'Guides' }, { href: '/wiki/reglement/general/', label: 'Règlement' }] },
];

export default function BoutiqueLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <EnteteBoutique />
      <main id="contenu" tabIndex={-1} className="boutique">
        {children}
      </main>
      <footer className="pied">
        <Vague trace="b" ton="couche" />
        <div className="cadre">
          <div className="pied__plan">
            {COLONNES.map(({ titre, liens }) => (
              <nav key={titre} aria-label={titre}>
                <h2>{titre}</h2>
                <ul>
                  {liens.map(({ href, label }) => (
                    <li key={href}>
                      <Lien href={href}>{label}</Lien>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <p className="pied__tebex">Tebex est le revendeur officiel de cette boutique&nbsp;: il encaisse, facture et envoie le reçu. Story&nbsp;V n’est ni approuvé, ni sponsorisé, ni soutenu par Rockstar&nbsp;Games.</p>
          <div className="pied__bas">
            <p>© 2026 {SITE.name}</p>
            <Lien href="/">Retour au site</Lien>
            <Lien href="/confidentialite/">Confidentialité</Lien>
          </div>
        </div>
      </footer>
    </>
  );
}
