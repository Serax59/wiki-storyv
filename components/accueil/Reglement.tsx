import type { Camp } from '@/lib/camp';
import { getDocs } from '@/lib/content';
import { Griffes } from '../Griffes';
import { Liste } from '../Liste';

type Volet = { cle: string; titre: string; camp: Camp; chapitres: Record<string, string> };

const VOLETS: Volet[] = [
  {
    cle: 'tous',
    titre: 'Pour tout le monde',
    camp: 'vert',
    chapitres: {
      general: 'Respect, comptes, triche et micro',
      rp: 'Fear RP, Pain RP et metagaming',
      lexique: 'Tous les mots du RP à connaître',
      discord: 'Salons, vocaux et créateurs de contenu',
    },
  },
  {
    cle: 'illegal',
    titre: 'Côté illégal',
    camp: 'illegal',
    chapitres: {
      illegal: 'Groupes, armes et enlèvements',
      braquages: 'Conditions, négociation et otages',
      gangs: 'Paliers, quartiers, alliances et guerres',
    },
  },
  {
    cle: 'suites',
    titre: 'Quand ça tourne mal',
    camp: 'services',
    chapitres: {
      'lois-justice': 'Tes droits, les fouilles et les amendes',
      sanctions: 'Ce que tu risques et comment contester',
    },
  },
];

export const Reglement = () => {
  const docs = getDocs('wiki');
  return (
    <div className="code">
      {VOLETS.map(({ cle, titre, camp, chapitres }) => (
        <section key={cle} className={`code__volet code__volet--${cle}`} data-camp={camp}>
          <Griffes coin="bas" camp={camp} sizes="260px" />
          {cle === 'tous' && <p className="code__regle">Une scène perdue mais bien jouée vaut mieux qu’une victoire gagnée en trichant avec les règles.</p>}
          <h3>{titre}</h3>
          <Liste
            niveau="h4"
            lignes={Object.entries(chapitres).map(([page, texte]) => {
              const doc = docs.find(({ href }) => href === `/wiki/reglement/${page}/`);
              if (!doc) throw new Error(`Chapitre du règlement introuvable : ${page}`);
              return { href: doc.href, titre: doc.title, texte };
            })}
          />
        </section>
      ))}
    </div>
  );
};
