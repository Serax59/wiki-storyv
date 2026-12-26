import { Banniere } from '@/components/Banniere';
import { Lien } from '@/components/Lien';
import { Relief } from '@/components/pages/Relief';
import { Section } from '@/components/Section';
import { Visuel } from '@/components/Visuel';
import { getDocs, type Doc } from '@/lib/content';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { metaPage, photoDe } from '@/lib/site';
import '../pages.css';
import './guides.css';

export const metadata = metaPage({
  titre: 'Guides GTA RP et FiveM',
  description: 'Installer FiveM, relier Discord, vider le cache, ouvrir un ticket, comprendre le RP\u00a0: les guides pour bien démarrer sur Story\u00a0V.',
  photo: 'guides',
});

const FIL = [{ href: '/', label: 'Accueil' }, { label: 'Guides' }];

const Chapitres = ({ doc }: { doc: Doc }) => (
  <ul className="chapitres-guide" aria-label={`Dans le guide ${doc.card}`}>
    {doc.sections.map(({ id, title }) => (
      <li key={id}>
        <Lien href={`${doc.href}#${id}`}>{title}</Lien>
      </li>
    ))}
  </ul>
);

export default function Guides() {
  const guides = getDocs('guides');
  const parcours = guides.filter(({ category }) => category === 'Bien démarrer');
  const secours = guides.filter((doc) => !parcours.includes(doc));
  return (
    <div data-camp="guides">
      <DonneesStructurees donnees={[filAriane(FIL, '/guides/')]} />
      <Banniere camp="guides" photo="guides" titre="Guides" accroche="De l’installation à ta première scène, on t’accompagne." fil={FIL} />
      <Section titre="Bien démarrer" className="section-parcours">
        <ol className="parcours">
          {parcours.map((doc) => (
            <li key={doc.href} className="etape">
              <Relief camp="guides" photo={photoDe(doc)} sizes="(min-width: 1024px) 400px, 60vw" className="etape__image" />
              <div className="etape__texte">
                <h3>
                  <Lien href={doc.href} className="etendu">
                    {doc.title}
                  </Lien>
                </h3>
                <p>{doc.description}</p>
                <Chapitres doc={doc} />
              </div>
            </li>
          ))}
        </ol>
      </Section>
      {secours.length > 0 && (
        <Section titre={<>Un souci&nbsp;?</>} alterne vague="b">
          <ul className="secours">
            {secours.map((doc) => (
              <li key={doc.href} className="secours__guide">
                <span className="secours__objet">
                  <Visuel nom={photoDe(doc)} camp="guides" sizes="(min-width: 1024px) 300px, 45vw" />
                </span>
                <h3>
                  <Lien href={doc.href} className="etendu">
                    {doc.title}
                  </Lien>
                </h3>
                <p>{doc.description}</p>
                <Chapitres doc={doc} />
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
