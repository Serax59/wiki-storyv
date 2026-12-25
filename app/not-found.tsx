import Link from 'next/link';
import { Accent } from '@/components/Blocks';

export default function NotFound() {
  return (
    <section className="sec sec--page">
      <div className="wrap notfound">
        <p className="kicker">Erreur 404</p>
        <h1 className="page-title">
          Cette page <Accent>n’existe pas.</Accent>
        </h1>
        <p className="sec-text">Elle a peut-être été déplacée. Cherche dans le wiki ou reviens à l’accueil.</p>
        <div className="hero__cta hero__cta--left">
          <Link className="btn btn--accent" href="/wiki/">
            Chercher dans le wiki
          </Link>
          <Link className="btn btn--outline" href="/">
            Retour à l’accueil
          </Link>
        </div>
      </div>
    </section>
  );
}
