import Link from 'next/link';
import { Visual } from './Visual';
import { LiftCard, Stagger } from './motion';

type BannerProps = { image: string | null; label: string; kicker?: string; size?: 'lg' | 'md' };

/** Bannière « en image » : visuel teinté vert sombre, titre en capitales posé dessus. */
export const Banner = ({ image, label, kicker, size = 'lg' }: BannerProps) => (
  <div className={`banner banner--${size}`}>
    <Visual name={image} alt="" className="banner__img" />
    <span className="banner__shade" aria-hidden="true" />
    <span className="banner__text">
      {kicker && <span className="banner__kicker">{kicker}</span>}
      <span className="banner__label">{label}</span>
    </span>
  </div>
);

export type BannerLink = { href: string; label: string; kicker?: string; image: string | null; text?: string };

export const BannerGrid = ({ items, title }: { items: BannerLink[]; title?: string }) => (
  <div className="banner-grid-wrap">
    {title && <p className="banner-grid__title">{title}</p>}
    <Stagger className="banner-grid">
      {items.map((item) => (
        <LiftCard key={item.href}>
          <Link href={item.href} className="banner-link">
            <Banner image={item.image} label={item.label} kicker={item.kicker} size="md" />
            {item.text && <span className="banner-link__text">{item.text}</span>}
          </Link>
        </LiftCard>
      ))}
    </Stagger>
  </div>
);
