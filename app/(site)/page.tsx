import type { Metadata } from 'next';
import { Bouton } from '@/components/Bouton';
import { Faq } from '@/components/Faq';
import { Fond } from '@/components/Fond';
import { Lien } from '@/components/Lien';
import { Liste } from '@/components/Liste';
import { Section } from '@/components/Section';
import { Vague } from '@/components/Vague';
import { Visuel } from '@/components/Visuel';
import { Commencer } from '@/components/accueil/Commencer';
import { Heros } from '@/components/accueil/Heros';
import { Manifeste } from '@/components/accueil/Manifeste';
import { Roles } from '@/components/accueil/Roles';
import { Voies } from '@/components/accueil/Voies';
import { campDe } from '@/lib/camp';
import { formatDate, getDocs } from '@/lib/content';
import { DonneesStructurees, ORGANISATION, SITE_WEB } from '@/lib/seo';
import { FAQ, metaPage, photoDe, SITE } from '@/lib/site';
import './accueil.css';

export const metadata: Metadata = {
  ...metaPage({ titre: SITE.title, description: SITE.description, photo: 'accueil' }),
  title: { absolute: SITE.title },
};

const REGLEMENT = '/wiki/reglement/';

const SuiteVers = ({ href, children }: { href: string; children: string }) => (
  <Bouton variante="secondaire" href={href}>
    {children}
  </Bouton>
);

export default function Accueil() {
  const [derniere, ...precedentes] = getDocs('actualites').slice(0, 3);
  const chapitres = getDocs('wiki').filter((d) => d.href.startsWith(REGLEMENT) && d.href !== REGLEMENT);

  return (
    <>
      <DonneesStructurees donnees={[SITE_WEB, ORGANISATION]} />
      <Heros />
      <Manifeste />
      <Voies />
      <Roles />

      <Section vague="a" titre="Trois étapes pour commencer" className="debuter">
        <Commencer />
        <SuiteVers href="/guides/">Voir tous les guides</SuiteVers>
      </Section>

      <Section vague="b" alterne className="lectures">
        <div className="lectures__tete">
          <h2>Des règles écrites, les mêmes pour tous</h2>
          <div className="lectures__suites">
            <SuiteVers href={REGLEMENT}>Voir tout le règlement</SuiteVers>
            <SuiteVers href="/quiz/">Faire le quiz</SuiteVers>
          </div>
        </div>
        <Liste
          className="regles"
          lignes={chapitres.map((d) => ({ href: d.href, titre: d.title, photo: photoDe(d), camp: campDe(d.href) }))}
        />
      </Section>

      <Section vague="a" titre="Les dernières nouvelles" action={<SuiteVers href="/actualites/">Voir toutes les actualités</SuiteVers>} className="nouvelles">
        <Lien className="recente contour" href={derniere.href}>
          <Fond className="recente__fond" />
          <Visuel nom={photoDe(derniere)} sizes="(min-width: 1920px) 640px, (min-width: 1024px) 480px, 60vw" className="recente__objet" />
          <div className="recente__texte">
            <h3 className="griffable">
              <span className="entailles" aria-hidden="true" />
              {derniere.title}
            </h3>
            <p>{derniere.description}</p>
            <p className="liste__meta">
              {derniere.tag}, {formatDate(derniere.date)}
            </p>
          </div>
        </Lien>
        <Liste
          lignes={precedentes.map((d) => ({ href: d.href, titre: d.title, texte: d.description, meta: `${d.tag}, ${formatDate(d.date)}` }))}
        />
      </Section>

      <section className="section questions">
        <div className="cadre">
          <div className="questions__tete">
            <h2>Avant de venir, tu te demandes…</h2>
            <SuiteVers href="/faq/">Voir toutes les questions</SuiteVers>
          </div>
          <Faq questions={FAQ.slice(0, 3)} ouverte />
        </div>
      </section>

      <section className="final">
        <Fond griffes="bas" className="final__fond">
          <div className="cadre">
            <h2>La ville t’attend</h2>
            <p className="accroche">Il lui manque un nom&nbsp;: le tien. Rejoins le Discord et sois là dès le premier&nbsp;jour.</p>
            <Bouton taille="grand" href={SITE.discord} icone="discord">
              Rejoindre le Discord
            </Bouton>
          </div>
        </Fond>
        <Vague className="final__levre" miroir trace="b" />
      </section>
    </>
  );
}
