import { withBase } from '@/lib/site';

const LARGEURS = [480, 864, 1296];
const TAILLES = '(min-width: 1920px) 576px, (min-width: 600px) 460px, 74vw';

export const LogoAnime = ({ alt }: { alt: string }) => (
  <div className="logo-anime">
    <picture>
      <source type="image/avif" srcSet={LARGEURS.map((largeur) => `${withBase(`/logos/neon-${largeur}.avif`)} ${largeur}w`).join(', ')} sizes={TAILLES} />
      <img src={withBase('/logos/neon-720.webp')} width={1860} height={1550} alt={alt} decoding="async" loading="eager" fetchPriority="high" />
    </picture>
    <img className="logo-anime__halo" src={withBase('/logos/neon-halo.webp')} width={640} height={533} alt="" decoding="async" />
  </div>
);
