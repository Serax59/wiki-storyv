import { withBase } from '@/lib/site';

const LARGEURS = [480, 960, 1296];
const TAILLES = '(min-width: 1920px) 576px, (min-width: 600px) 460px, 74vw';

export const LogoAccueil = ({ alt }: { alt: string }) => (
  <picture>
    <source type="image/avif" srcSet={LARGEURS.map((largeur) => `${withBase(`/logos/complet-${largeur}.avif`)} ${largeur}w`).join(', ')} sizes={TAILLES} />
    <img className="logo-accueil" src={withBase('/logos/complet-720.webp')} width={1641} height={1373} alt={alt} decoding="async" loading="eager" fetchPriority="high" />
  </picture>
);
