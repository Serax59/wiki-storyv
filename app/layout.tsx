import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { Compteur } from '@/components/Compteur';
import { Transitions } from '@/components/Transitions';
import depart from '@/lib/depart.json';
import { SITE, withBase } from '@/lib/site';
import './globals.css';

const montserrat = localFont({
  src: './fonts/montserrat-latin.woff2',
  weight: '100 900',
  variable: '--police',
  display: 'swap',
  adjustFontFallback: false,
  fallback: ['Repli Arial', 'Repli Roboto', 'system-ui', 'sans-serif'],
});

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}/`),
  title: { default: SITE.title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  openGraph: { type: 'website', siteName: SITE.name, locale: 'fr_FR', images: [{ url: withBase('/og/accueil.jpg'), width: 1200, height: 630, alt: SITE.name }] },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = { themeColor: '#0B0D0C', colorScheme: 'dark' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={montserrat.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: depart.animations }} />
      </head>
      <body>
        <a className="evitement" href="#contenu">
          Aller au contenu
        </a>
        {children}
        <Transitions />
        <Compteur />
      </body>
    </html>
  );
}
