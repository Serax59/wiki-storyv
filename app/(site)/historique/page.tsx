import { Banniere } from '@/components/Banniere';
import { Registre } from '@/components/historique/Registre';
import { lireRegistre } from '@/lib/registre';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { metaPage } from '@/lib/site';
import '../pages.css';

export const metadata = {
  ...metaPage({
    titre: 'Historique du wiki',
    description: 'Toutes les modifications du wiki et du règlement de Story\u00a0V\u00a0: la date, l’auteur et le texte avant et après.',
    photo: 'historique',
  }),
  robots: { index: false, follow: true },
};

const FIL = [{ href: '/', label: 'Accueil' }, { href: '/wiki/', label: 'Wiki' }, { label: 'Historique' }];

export default function Historique() {
  const entrees = lireRegistre();
  return (
    <>
      <DonneesStructurees donnees={[filAriane(FIL, '/historique/')]} />
      <Banniere photo="historique" titre="Historique" accroche="Rien ne change en douce : chaque modification est là, avec le texte avant et après." fil={FIL} />
      <div className="cadre registre">{entrees.length > 0 ? <Registre entrees={entrees} /> : <p>Aucune modification enregistrée pour le moment.</p>}</div>
    </>
  );
}
