'use client';

import { useEffect, useRef, useState } from 'react';
import { animationsLancees, suivreAnimations } from '@/lib/animations';
import { withBase } from '@/lib/site';

type Reseau = { saveData?: boolean; effectiveType?: string };
type Version = 'webm' | 'webp';
type Props = { sizes?: string; alt?: string; priorite?: boolean; className?: string };

const LARGEURS = [360, 540, 864];

const versionLisible = (): Version | null => {
  const reseau = (navigator as Navigator & { connection?: Reseau }).connection;
  if (!animationsLancees() || reseau?.saveData || /2g|3g/.test(reseau?.effectiveType ?? '')) return null;
  const safari = /iP(hone|ad|od)/.test(navigator.userAgent) || /^((?!chrome|chromium|android|crios|fxios).)*safari/i.test(navigator.userAgent);
  return safari ? 'webp' : 'webm';
};

export const LogoAnime = ({
  sizes = '(min-width: 1920px) 640px, (min-width: 1024px) 460px, (min-width: 600px) 400px, 74vw',
  alt = '',
  priorite = false,
  className = '',
}: Props) => {
  const bloc = useRef<HTMLDivElement>(null);
  const [version, setVersion] = useState<Version | null>(null);
  const [lance, setLance] = useState(false);

  useEffect(() => {
    let minuterie = 0;
    const guetter = new IntersectionObserver(([zone]) => {
      const film = bloc.current!.querySelector('video');
      if (!zone.isIntersecting) film?.pause();
      else if (film) film.play().catch(() => {});
      else setVersion(versionLisible());
    });
    const preparer = () => {
      minuterie = window.setTimeout(() => guetter.observe(bloc.current!), 200);
    };
    if (document.readyState === 'complete') preparer();
    else window.addEventListener('load', preparer, { once: true });
    const oublier = suivreAnimations(() => {
      setLance(false);
      setVersion(versionLisible());
    });
    return () => {
      oublier();
      window.removeEventListener('load', preparer);
      clearTimeout(minuterie);
      guetter.disconnect();
    };
  }, []);

  return (
    <div ref={bloc} className={`logo-anime ${className}`.trim()} data-lance={lance || undefined}>
      <picture>
        <source type="image/avif" srcSet={LARGEURS.map((largeur) => `${withBase(`/logos/neon-${largeur}.avif`)} ${largeur}w`).join(', ')} sizes={sizes} />
        <img src={withBase('/logos/neon-540.webp')} width={1080} height={900} alt={alt} decoding="async" {...(priorite ? ({ loading: 'eager', fetchPriority: 'high' } as const) : ({ loading: 'lazy' } as const))} />
      </picture>
      {version === 'webm' && (
        <video
          src={withBase(window.innerWidth < 768 ? '/logos/neon-anime.webm' : '/logos/neon-anime-864.webm')}
          width={720}
          height={600}
          muted
          loop
          autoPlay
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setLance(true)}
        />
      )}
      {version === 'webp' && <img src={withBase('/logos/neon-anime.webp')} width={720} height={600} alt="" onLoad={() => setLance(true)} />}
    </div>
  );
};
