import { ancreDe } from '@/lib/ancre';
import type { Question } from '@/lib/site';
import { Lien } from './Lien';
import { OuvrirAncre } from './OuvrirAncre';

type Props = { questions: Question[]; niveau?: 'h2' | 'h3'; ouverte?: boolean };

export const Faq = ({ questions, niveau: Titre = 'h3', ouverte = false }: Props) => (
  <div className="faq">
    <OuvrirAncre />
    {questions.map(({ q, a, lien }, i) => (
      <details key={q} id={ancreDe(q)} name="faq" open={ouverte && i === 0}>
        <summary>
          <Titre className="faq__question">{q}</Titre>
          <span className="faq__signe" />
        </summary>
        <div className="faq__reponse">
          <p>{a}</p>
          {lien && (
            <Lien className="lien" href={lien.href}>
              {lien.texte}
            </Lien>
          )}
        </div>
      </details>
    ))}
  </div>
);
