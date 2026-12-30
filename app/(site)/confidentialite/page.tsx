import { Fil } from '@/components/Fil';
import { Lien } from '@/components/Lien';
import { Visuel } from '@/components/Visuel';
import { DonneesStructurees, filAriane } from '@/lib/seo';
import { metaPage, SITE } from '@/lib/site';
import '../pages.css';
import './confidentialite.css';

export const metadata = metaPage({
  titre: 'Confidentialité',
  description: 'Le site Story\u00a0V ne dépose aucun cookie. Ce qu’on compte quand tu le visites, ce qu’on garde quand tu postules ou ouvres un ticket, et comment nous joindre.',
  photo: 'defaut',
});

const FIL = [{ href: '/', label: 'Accueil' }, { label: 'Confidentialité' }];

export default function Confidentialite() {
  return (
    <div className="cadre discretion">
      <DonneesStructurees donnees={[filAriane(FIL, '/confidentialite/')]} />
      <header>
        <Fil etapes={FIL} />
        <h1>Confidentialité</h1>
        <p className="accroche">Ce qu’on garde, et pourquoi.</p>
        <Visuel nom="cadenas" priorite sizes="(min-width: 1024px) 200px, 110px" />
      </header>
      <div className="discretion__texte">
        <section>
          <h2>Quand tu visites le site</h2>
          <p className="discretion__fort">Aucun cookie, aucun compte à créer.</p>
          <p>
            On compte les visites pour savoir quelles pages servent. On garde la page ouverte, le temps passé, l’heure, le type d’appareil, le site d’où tu viens, tes clics sur le Discord et sur les articles, et
            ton pays, d’après l’heure et la langue de ton appareil.
          </p>
          <p>
            Ton adresse IP sert à ne pas te compter deux fois et à repérer les robots et les VPN. On ne la garde pas&nbsp;: on enregistre un code à la place. Ces chiffres et ce code sont effacés après
            13&nbsp;mois.
          </p>
          <p>Pour ne pas être compté, active «&nbsp;Ne pas me pister&nbsp;» dans ton navigateur.</p>
        </section>
        <section>
          <h2>Quand tu postules au staff</h2>
          <p>
            Le bot vérifie ton compte avec un code envoyé sur Discord. On garde ton identifiant et ton pseudo Discord, tes réponses, ton résultat au questionnaire et la décision du staff. Seule l’équipe de
            recrutement y a accès. Ces dossiers servent à suivre tes prochaines demandes&nbsp;; tu peux demander leur suppression.
          </p>
        </section>
        <section>
          <h2>Quand tu ouvres un ticket</h2>
          <p>
            À la fermeture, on garde une copie de la conversation&nbsp;: ton identifiant et ton pseudo Discord, les messages et les fichiers envoyés. Elle sert à revenir sur une décision ou une plainte. Seuls
            les responsables du serveur y ont accès&nbsp;; tu peux demander sa suppression. Si tu donnes une note à la fermeture, on garde la note et le ticket concerné, pour calculer la moyenne de chaque staff.
          </p>
        </section>
        <section>
          <h2>Quand tu poses une question sur le Discord</h2>
          <p>
            Dans le salon Questions, le bot peut te répondre avec une IA. Ton message et tes captures d’écran sont alors envoyés à Anthropic, l’entreprise qui fournit cette IA, sans ton pseudo. On garde les
            200&nbsp;dernières questions avec l’identifiant Discord et la réponse du bot, pour améliorer l’aide.
          </p>
        </section>
        <section>
          <h2>L’espace staff</h2>
          <p>
            Il est réservé à l’équipe et passe par une connexion Discord. Il utilise l’identifiant, le pseudo, l’avatar et les rôles du compte connecté, ainsi que ses permissions sur le Discord staff,
            pour vérifier que la personne fait partie du staff. Un cookie de session garde la connexion ouverte pendant 30&nbsp;jours après la dernière visite.
          </p>
        </section>
        <section>
          <h2>Nous joindre</h2>
          <p>
            Une question sur tes données&nbsp;? Écris-nous sur le{' '}
            <Lien className="lien-texte" href={SITE.discord}>
              Discord Story&nbsp;V
            </Lien>
            .
          </p>
        </section>
      </div>
    </div>
  );
}
