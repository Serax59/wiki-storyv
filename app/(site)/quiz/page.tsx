import { Banniere } from '@/components/Banniere';
import { Lien } from '@/components/Lien';
import { Partie } from '@/components/quiz/Partie';
import { getQuiz, MANCHE } from '@/lib/quiz';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { metaPage } from '@/lib/site';
import './quiz.css';

export const metadata = metaPage({
  titre: 'Quiz\u00a0: es-tu prêt à entrer en ville\u00a0?',
  description: 'Des mises en situation tirées du règlement de Story\u00a0V\u00a0: Fear RP, NLR, otages, garde à vue. Teste-toi avant ta première connexion.',
  photo: 'quiz',
});

const FIL = [{ href: '/', label: 'Accueil' }, { label: 'Quiz' }];

export default function Quiz() {
  const questions = getQuiz();
  return (
    <div data-camp="quiz">
      <DonneesStructurees donnees={[filAriane(FIL, '/quiz/')]} />
      <Banniere camp="quiz" photo="quiz" titre="Quiz" accroche={`${MANCHE} situations tirées au hasard dans le règlement. Ton personnage s’en sortirait-il ?`} fil={FIL} />
      <section id="partie" className="quiz" aria-label="Mises en situation">
        <Partie reserve={questions} manche={MANCHE} />
        <noscript>
          <div className="cadre quiz__lecture faq">
            {questions.map(({ situation, regle, source, href }) => (
              <details key={situation}>
                <summary>
                  <h2 className="faq__question">{situation}</h2>
                  <span className="faq__signe" />
                </summary>
                <div className="faq__reponse">
                  <p>«&nbsp;{regle}&nbsp;»</p>
                  <Lien className="lien" href={href}>
                    {source}
                  </Lien>
                </div>
              </details>
            ))}
          </div>
        </noscript>
      </section>
    </div>
  );
}
