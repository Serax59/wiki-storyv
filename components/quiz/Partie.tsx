'use client';

import { useEffect, useRef, useState, type KeyboardEvent as ToucheReact } from 'react';
import type { QuestionQuiz } from '@/lib/quiz';
import { SITE } from '@/lib/site';
import { tirer } from '@/lib/tirage';
import { arrowRight, check, discord, rotateCcw, x } from '../icones/traces';
import { Lien } from '../Lien';
import { Scene } from '../recherche/Scene';
import { Trace } from '../Trace';
import { Vague } from '../Vague';

const TAILLES = '(min-width: 1024px) 460px, 60vw';

const BILANS = [
  { seuil: 0.8, titre: 'La ville t’attend.', texte: 'Tu connais les règles qui comptent. Il ne te reste qu’à rejoindre le Discord.' },
  { seuil: 0.5, titre: 'Tu tiens l’essentiel.', texte: 'Relis les règles ci-dessous et tu seras à l’aise dès ta première scène.' },
  { seuil: 0, titre: 'Tu viens d’apprendre plusieurs règles.', texte: 'C’est le but. Relis-les tranquillement, puis refais un tour.' },
];

const Reperes = ({ questions, reponses, rang }: { questions: QuestionQuiz[]; reponses: number[]; rang: number }) => (
  <div className="reperes" aria-hidden="true">
    {questions.map(({ situation, bonne }, i) => (
      <span key={situation} className="entailles" data-etat={i < reponses.length ? (reponses[i] === bonne ? 'juste' : 'revoir') : i === rang ? 'encours' : undefined} />
    ))}
  </div>
);

export const Partie = ({ reserve, manche }: { reserve: QuestionQuiz[]; manche: number }) => {
  const [questions, setQuestions] = useState(() => reserve.slice(0, manche));
  const [tiree, setTiree] = useState(false);
  const [reponses, setReponses] = useState<number[]>([]);
  const [rang, setRang] = useState(0);
  const titre = useRef<HTMLHeadingElement>(null);
  const suite = useRef<HTMLButtonElement>(null);
  const liste = useRef<HTMLOListElement>(null);
  const entamee = useRef(false);

  const total = questions.length;
  const finie = rang === total;
  const question = questions[rang];
  const choisie = reponses[rang];
  const repondue = choisie !== undefined;
  const score = questions.filter(({ bonne }, i) => reponses[i] === bonne).length;

  const repondre = (choix: number) => {
    entamee.current = true;
    setReponses((avant) => (avant.length === rang ? [...avant, choix] : avant));
  };

  const recommencer = () => {
    setQuestions(tirer(reserve, manche));
    setReponses([]);
    setRang(0);
  };

  useEffect(() => {
    setQuestions(tirer(reserve, manche));
    setTiree(true);
  }, [reserve, manche]);

  useEffect(() => {
    const bouton = suite.current;
    if (!repondue || !bouton) return;
    bouton.focus({ preventScroll: true });
    const ouvertures = bouton.closest('.verdict')!.getAnimations().map(({ finished }) => finished);
    Promise.allSettled(ouvertures).then(() => bouton.scrollIntoView({ block: 'nearest' }));
  }, [repondue, rang]);

  useEffect(() => {
    if (!entamee.current) return;
    titre.current?.focus({ preventScroll: true });
    titre.current?.closest('.quiz')?.scrollIntoView({ block: 'start' });
  }, [rang]);

  useEffect(() => {
    if (finie || repondue) return;
    const surTouche = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || document.querySelector('dialog[open]')) return;
      const cible = event.target as Element;
      if (!cible.matches('body, main') && !cible.closest('.partie')) return;
      liste.current?.querySelectorAll('button')[Number(event.key) - 1]?.click();
    };
    window.addEventListener('keydown', surTouche);
    return () => window.removeEventListener('keydown', surTouche);
  }, [finie, repondue, rang]);

  const parcourir = (event: ToucheReact) => {
    const pas = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (!pas) return;
    event.preventDefault();
    const boutons = [...liste.current!.querySelectorAll('button')];
    boutons[(boutons.indexOf(event.target as HTMLButtonElement) + pas + boutons.length) % boutons.length]?.focus();
  };

  if (!question) {
    const bilan = BILANS.find(({ seuil }) => score >= seuil * total)!;
    const aRevoir = questions.filter(({ bonne }, i) => reponses[i] !== bonne);
    const pret = bilan === BILANS[0];
    return (
      <div className="partie partie--finie">
        <div className="partie__texte">
          <Reperes questions={questions} reponses={reponses} rang={rang} />
          <p className="partie__score">
            {score}
            <span> sur {total}</span>
          </p>
          <h2 ref={titre} tabIndex={-1}>
            {bilan.titre}
          </h2>
          <p className="accroche">{bilan.texte}</p>
          <div className="boutons">
            {pret && (
              <Lien className="bouton bouton--principal bouton--grand" href={SITE.discord}>
                <Trace trace={discord} /> Rejoindre le Discord
              </Lien>
            )}
            <button type="button" className={`bouton bouton--${pret ? 'secondaire' : 'principal'} bouton--grand`} onClick={recommencer}>
              <Trace trace={rotateCcw} /> Recommencer
            </button>
          </div>
          {aRevoir.length > 0 && (
            <div className="partie__relire">
              <h3>À relire</h3>
              <ul className="liste">
                {aRevoir.map(({ href, regle, source }) => (
                  <li key={regle}>
                    <Lien className="liste__lien" href={href}>
                      <span className="entailles" aria-hidden="true" />
                      <span className="liste__corps">
                        <span className="partie__regle">{regle}</span>
                        <span className="liste__meta">{source}</span>
                      </span>
                      <Trace trace={arrowRight} className="liste__fleche" />
                    </Lien>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <Scene className="partie__scene" objet={pret ? 'passeport' : 'des'} camp="quiz" sizes={TAILLES}>
          <Vague className="partie__levre" />
        </Scene>
      </div>
    );
  }

  const { situation, choix, bonne, regle, source, href, objet } = question;
  return (
    <div className="partie" data-attente={!tiree || undefined}>
      <div className="partie__texte" key={rang}>
        <div className="partie__avancee">
          <Reperes questions={questions} reponses={reponses} rang={rang} />
          <p>
            Situation {rang + 1} sur {total}
          </p>
        </div>
        <h2 ref={titre} id="situation" tabIndex={-1}>
          {situation}
        </h2>
        <ol ref={liste} className="choix" aria-labelledby="situation" onKeyDown={parcourir}>
          {choix.map((reponse, i) => {
            const etat = !repondue ? undefined : i === bonne ? 'juste' : i === choisie ? 'erreur' : 'autre';
            return (
              <li key={reponse}>
                <button type="button" className="contour choix__bouton" data-etat={etat} disabled={repondue} onClick={() => repondre(i)}>
                  <span className="choix__repere" aria-hidden="true">
                    {etat === 'juste' || etat === 'erreur' ? <Trace trace={etat === 'juste' ? check : x} taille={22} /> : i + 1}
                  </span>
                  <span>
                    {reponse}
                    {etat === 'juste' && <span className="sr-only"> (bonne réponse)</span>}
                    {etat === 'erreur' && <span className="sr-only"> (ta réponse)</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <Scene className="partie__scene" objet={objet} camp="quiz" sizes={TAILLES}>
        <div className="verdict" data-ouvert={repondue || undefined}>
          <div className="verdict__boite">
            <Vague ton="panneau" />
            <div className="verdict__corps">
              <div role="status">
                {repondue && (
                  <>
                    <p className="verdict__titre">{choisie === bonne ? 'C’est ça.' : 'Pas tout à fait.'}</p>
                    <blockquote>«&nbsp;{regle}&nbsp;»</blockquote>
                  </>
                )}
              </div>
              {repondue && (
                <>
                  <Lien className="lien-texte" href={href}>
                    {source}
                  </Lien>
                  <button ref={suite} type="button" className="bouton bouton--principal" onClick={() => setRang(rang + 1)}>
                    {rang + 1 === total ? 'Voir mon résultat' : 'Situation suivante'} <Trace trace={arrowRight} taille={18} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
        <Vague className="partie__levre" />
      </Scene>
    </div>
  );
};
