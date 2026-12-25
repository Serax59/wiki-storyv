import Link from 'next/link';
import { SITE, withBase } from '@/lib/site';

const COLUMNS = [
  { title: 'Serveur', links: [['/actualites/', 'Actualités'], ['/wiki/', 'Wiki'], ['/recrutements/', 'Recrutements'], ['/faq/', 'FAQ']] },
  { title: 'Règlement', links: [['/wiki/reglement/general/', 'Règles générales'], ['/wiki/reglement/rp/', 'Règles RP'], ['/wiki/reglement/discord/', 'Règlement Discord'], ['/wiki/reglement/sanctions/', 'Sanctions']] },
  { title: 'Bien démarrer', links: [['/guides/installer-fivem/', 'Installer FiveM'], ['/guides/relier-discord/', 'Relier Discord à FiveM'], ['/guides/vider-cache/', 'Vider le cache FiveM'], ['/guides/', 'Tous les guides']] },
];

export const Footer = () => (
  <footer className="footer">
    <div className="skyline" aria-hidden="true" />
    <div className="wrap footer__grid">
      <div className="footer__brand">
        <Link href="/" className="brand brand--footer" aria-label="Story V, accueil">
          <img src={withBase('/images/logo.png')} alt="" width={40} height={34} />
          <span>
            <span>
              Story <b>V</b>
            </span>
            <small>Roleplay</small>
          </span>
        </Link>
        <p>Serveur GTA RP français sur FiveM. Légal, illégal ou services publics : à Los Santos, chacun écrit sa Story.</p>
        <a className="icon-btn icon-btn--ghost" href={SITE.discord} target="_blank" rel="noreferrer" aria-label="Discord Story V">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.3 4.4A19.6 19.6 0 0 0 15.4 3l-.6 1.3a18 18 0 0 0-5.6 0L8.6 3a19.5 19.5 0 0 0-4.9 1.4C.6 9-.3 13.6.1 18.1a19.8 19.8 0 0 0 6 3l1.3-2.1a12.7 12.7 0 0 1-2-1l.5-.4a14 14 0 0 0 12.2 0l.5.4c-.6.4-1.3.7-2 1l1.3 2.1a19.7 19.7 0 0 0 6-3c.5-5.2-.8-9.7-3.6-13.7Z" />
          </svg>
        </a>
      </div>
      {COLUMNS.map((column) => (
        <div key={column.title} className="footer__col">
          <p className="footer__title">{column.title}</p>
          <ul>
            {column.links.map(([href, label]) => (
              <li key={href}>
                <Link href={href!}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
    <div className="wrap footer__bottom">
      <span>STORY V · discord.gg/storyv · © 2026</span>
      <span>Non affilié à Rockstar Games ni à Take-Two Interactive.</span>
    </div>
  </footer>
);
