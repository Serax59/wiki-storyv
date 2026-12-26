import { Banniere } from '@/components/Banniere';
import { Bouton } from '@/components/Bouton';
import { Faq } from '@/components/Faq';
import { Visuel } from '@/components/Visuel';
import { DonneesStructurees, filAriane, pageDeQuestions } from '@/lib/seo';
import { FAQ, metaPage, SITE } from '@/lib/site';
import '../pages.css';
import './faq.css';

export const metadata = metaPage({
  titre: 'Questions fréquentes',
  description: 'Gratuit ou payant, whitelist, date d’ouverture, groupes illégaux, recrutement du staff\u00a0: les réponses aux questions sur Story\u00a0V.',
  photo: 'faq',
});

const FIL = [{ href: '/', label: 'Accueil' }, { label: 'FAQ' }];

export default function PageFaq() {
  return (
    <div data-camp="faq">
      <DonneesStructurees donnees={[filAriane(FIL, '/faq/'), pageDeQuestions(FAQ)]} />
      <Banniere camp="faq" photo="faq" titre="FAQ" accroche="Tout ce que tu te demandes avant de poser tes valises en ville." fil={FIL} />
      <div className="cadre reponses">
        <Faq questions={FAQ} niveau="h2" ouverte />
        <aside className="ailleurs">
          <span className="ailleurs__objet">
            <Visuel nom="casque" camp="faq" sizes="220px" />
          </span>
          <h2>Une autre question&nbsp;?</h2>
          <p>
            Pose-la dans le salon Questions du Discord, ou tape <code>/wiki</code>&nbsp;: le bot te propose l’article qui répond.
          </p>
          <Bouton href={SITE.discord} icone="discord">
            Rejoindre le Discord
          </Bouton>
        </aside>
      </div>
    </div>
  );
}
