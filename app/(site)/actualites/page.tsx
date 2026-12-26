import { Bouton } from '@/components/Bouton';
import { Banniere } from '@/components/Banniere';
import { Griffes } from '@/components/Griffes';
import { Traces } from '@/components/historique/Traces';
import { Lien } from '@/components/Lien';
import { Section } from '@/components/Section';
import { Visuel } from '@/components/Visuel';
import { formatDate, getDocs, type Doc } from '@/lib/content';
import { lireRegistre } from '@/lib/registre';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { metaPage, photoDe } from '@/lib/site';
import '../pages.css';
import './actualites.css';

export const metadata = metaPage({
  titre: 'Actualités du serveur',
  description: 'Annonces, nouveautés et mises à jour de Story\u00a0V, serveur GTA\u00a0RP français sur FiveM\u00a0: ce qui change sur le Discord, le bot et le wiki.',
  photo: 'actualites',
});

const FIL = [{ href: '/', label: 'Accueil' }, { label: 'Actualités' }];

const Jour = ({ date }: { date: string }) => {
  const [jour, mois, annee] = formatDate(date).split('/');
  return (
    <time className="ancienne__date" dateTime={date}>
      {jour}/{mois}
      <small>/{annee}</small>
    </time>
  );
};

const parJour = (docs: Doc[]) => [...Map.groupBy(docs, ({ date }) => date).values()];

const Une = ({ doc }: { doc: Doc }) => (
  <Lien className="une contour" href={doc.href}>
    <Griffes coin="bas" camp="actualites" priorite sizes="(min-width: 1024px) 300px, 45vw" />
    <span className="une__objet">
      <Visuel nom={photoDe(doc)} camp="actualites" priorite sizes="(min-width: 1024px) 480px, 70vw" />
    </span>
    <div className="une__texte">
      <h2 className="griffable">
        <span className="entailles" aria-hidden="true" />
        {doc.title}
      </h2>
      <p>{doc.description}</p>
      <p className="une__meta">
        {doc.tag}
        {doc.date && <time dateTime={doc.date}>{formatDate(doc.date)}</time>}
      </p>
      <span className="lien">Lire l’article</span>
    </div>
  </Lien>
);

export default function Actualites() {
  const [derniere, ...anciennes] = getDocs('actualites');
  const modifications = lireRegistre().slice(0, 5);
  return (
    <div data-camp="actualites">
      <DonneesStructurees donnees={[filAriane(FIL, '/actualites/')]} />
      <Banniere camp="actualites" photo="actualites" titre="Actualités" accroche="Ce qui bouge à Los Santos, dès que ça bouge." fil={FIL} />
      <div className="cadre journal">
        {derniere && <Une doc={derniere} />}
        {anciennes.length > 0 && (
          <ul className="anciennes">
            {parJour(anciennes).map((lot) => (
              <li key={lot[0]!.href} className="anciennes__jour">
                {lot[0]!.date && lot[0]!.date !== derniere?.date && <Jour date={lot[0]!.date} />}
                <ul className="anciennes__lot">
                  {lot.map((doc) => (
                    <li key={doc.href}>
                      <Lien className="ancienne" href={doc.href}>
                        <div>
                          <h2 className="griffable">
                            <span className="entailles" aria-hidden="true" />
                            {doc.title}
                          </h2>
                          <p>{doc.description}</p>
                          {doc.tag && <p className="ancienne__tag">{doc.tag}</p>}
                        </div>
                        <span className="ancienne__objet">
                          <Visuel nom={photoDe(doc)} camp="actualites" sizes="(min-width: 768px) 200px, 110px" />
                        </span>
                      </Lien>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </div>
      {modifications.length > 0 && (
        <Section
          className="recentes"
          titre="Dernières modifications"
          texte="Ce qui vient de changer dans le wiki et le règlement."
        >
          <Traces entrees={modifications} max={3} niveau="h3" />
          <Bouton className="recentes__tout" variante="secondaire" href="/historique/" icone="clock">
            Voir toutes les modifications
          </Bouton>
        </Section>
      )}
    </div>
  );
}
