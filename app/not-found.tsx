import type { Metadata } from 'next';
import { Bouton } from '@/components/Bouton';
import { Cadre } from '@/components/Cadre';
import { Fond } from '@/components/Fond';
import { Griffes } from '@/components/Griffes';
import { Lien } from '@/components/Lien';
import { Visuel } from '@/components/Visuel';
import { withBase } from '@/lib/site';
import './(site)/pages.css';
import './introuvable.css';

export const metadata: Metadata = { title: 'Page introuvable' };

const PISTES = [
  { href: '/wiki/reglement/', titre: 'Le règlement' },
  { href: '/guides/installer-fivem/', titre: 'Installer FiveM' },
  { href: '/faq/', titre: 'Questions fréquentes' },
  { href: '/', titre: 'Retour à l’accueil' },
];

export default function Introuvable() {
  return (
    <Cadre>
      <Fond priorite className="impasse sous-entete">
        <Griffes coin="bas" priorite sizes="(min-width: 1967px) 1003px, (min-width: 900px) 51vw, 560px" />
        <div className="cadre impasse__cadre">
          <div className="impasse__texte">
            <h1>Cette rue n’existe pas</h1>
            <p className="accroche">La page a changé d’adresse, ou elle n’a jamais été construite.</p>
            <form role="search" action={withBase('/wiki/')}>
              <label className="etiquette" htmlFor="recherche-perdue">
                Cherche dans le wiki
              </label>
              <div>
                <input id="recherche-perdue" className="champ" type="search" name="q" placeholder="Braquage, permis…" />
                <Bouton type="submit">Chercher</Bouton>
              </div>
            </form>
            <ul className="impasse__pistes">
              {PISTES.map(({ href, titre }) => (
                <li key={href}>
                  <Lien className="lien" href={href}>
                    {titre}
                  </Lien>
                </li>
              ))}
            </ul>
          </div>
          <div className="impasse__objet">
            <Visuel nom="perdu" priorite sizes="(min-width: 1024px) 480px, 60vw" />
          </div>
        </div>
      </Fond>
    </Cadre>
  );
}
