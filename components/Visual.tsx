import { imageExists } from '@/lib/content';
import { withBase } from '@/lib/site';

type Props = { name: string | null; alt: string; className?: string; priority?: boolean; tone?: 'vert' | 'sombre' };

const toneFor = (name: string | null) => ([...(name ?? '')].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 2 ? 'sombre' : 'vert');

/**
 * Affiche public/images/<name>. Tant que l'image n'est pas fournie, montre un visuel Story V
 * (skyline de Los Santos aux couleurs du serveur, avec le logo) pour que la page reste belle.
 */
export const Visual = ({ name, alt, className = '', priority = false, tone }: Props) => {
  if (name && imageExists(name)) {
    return <img className={`visual ${className}`} src={withBase(`/images/${name}`)} alt={alt} loading={priority ? 'eager' : 'lazy'} decoding="async" />;
  }
  const t = tone ?? toneFor(name);
  return (
    <div
      className={`visual visual--placeholder visual--${t} ${className}`}
      role="img"
      aria-label={alt}
      style={{ backgroundImage: `url(${withBase(`/images/fond-${t}.jpg`)})` }}
    >
      <img className="visual__logo" src={withBase('/images/logo.png')} alt="" aria-hidden="true" />
    </div>
  );
};
