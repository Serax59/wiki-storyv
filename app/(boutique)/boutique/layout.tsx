import type { ReactNode } from 'react';
import { EnteteBoutique } from '@/components/boutique/EnteteBoutique';
import { Lien } from '@/components/Lien';
import { Transitions } from '@/components/Transitions';
import { Vague } from '@/components/Vague';
import { SITE } from '@/lib/site';
import './boutique.css';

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
          <p className="pied__tebex">Tebex est le revendeur officiel de cette boutique&nbsp;: il encaisse, facture et envoie le reçu. Story&nbsp;V n’est ni approuvé, ni sponsorisé, ni soutenu par Rockstar&nbsp;Games.</p>
          <div className="pied__bas">
            <p>© 2026 {SITE.name}</p>
            <Lien href={SITE.discord}>Discord</Lien>
            <Lien href="/wiki/reglement/general/">Règlement</Lien>
            <Lien href="/confidentialite/">Confidentialité</Lien>
          </div>
        </div>
      </footer>
      <Transitions />
    </>
  );
}
