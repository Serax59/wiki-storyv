import type { Doc } from '@/lib/content';
import { campDe } from '@/lib/camp';
import { photoDe } from '@/lib/site';
import { Fond } from '../Fond';
import { Lien } from '../Lien';
import { Visuel } from '../Visuel';

export const Monde = ({ pages }: { pages: Doc[] }) => {
  const [page, ...autres] = pages;
  if (!page) return null;
  const camp = campDe(page.href);
  const acces = [
    ...page.sections.map(({ id, title }) => ({ href: `${page.href}#${id}`, titre: title })),
    ...autres.map(({ href, title }) => ({ href, titre: title })),
  ];
  return (
    <section className="monde" data-camp={camp} aria-labelledby={`monde-${page.slug.join('-')}`}>
      <Fond camp={camp} sizes="(min-width: 900px) 100vw, 170vw" className="monde__fond" />
      <div className="monde__cadre">
        <div className="monde__objet">
          <Visuel nom={photoDe(page)} camp={camp} sizes="(min-width: 900px) 460px, 70vw" />
        </div>
        <div className="monde__texte">
          <h2 id={`monde-${page.slug.join('-')}`}>
            <Lien href={page.href}>{page.title}</Lien>
          </h2>
          <p>{page.description}</p>
          <ul className="monde__acces">
            {acces.map(({ href, titre }) => (
              <li key={href}>
                <Lien className="lien" href={href}>
                  {titre}
                </Lien>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
