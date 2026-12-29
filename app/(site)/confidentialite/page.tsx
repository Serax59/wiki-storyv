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
        <p className="accroche">Tu lis le wiki, on ne te suit pas.</p>
        <Visuel nom="cadenas" priorite sizes="(min-width: 1024px) 200px, 110px" />
      </header>
      <div className="discretion__texte">
        <section>
          <h2>Quand tu visites le site</h2>
          <p className="discretion__fort">Aucun cookie, aucun compte à créer.</p>
          <p>
            On compte les visites pour savoir quelles pages servent&nbsp;: la page ouverte, le temps passé et le pays, d’après l’heure réglée sur ton appareil. Ton adresse IP sert seulement à ne te compter
            qu’une fois par jour&nbsp;; elle n’est pas enregistrée. Ces chiffres sont effacés après 13&nbsp;mois. Pour ne pas être compté, active «&nbsp;Ne pas me pister&nbsp;» dans ton navigateur.
          </p>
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
            les responsables du serveur y ont accès&nbsp;; tu peux demander sa suppression.
          </p>
        </section>
        <section>
          <h2>L’espace staff</h2>
          <p>
            Il est réservé à l’équipe et passe par une connexion Discord. Il utilise l’identifiant, le pseudo, l’avatar et les rôles du compte connecté, ainsi que ses permissions sur le Discord staff,
            pour vérifier que la personne fait partie du staff. Un cookie de session garde la connexion ouverte pendant 12&nbsp;heures.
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
