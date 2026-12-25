import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { MotionProvider } from '@/components/MotionProvider';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { HideOnStaff } from '@/components/HideOnStaff';
import { SITE, withBase } from '@/lib/site';
import './globals.css';

const geist = Geist({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-sans' });
const mono = Geist_Mono({ subsets: ['latin'], weight: ['400', '500'], variable: '--font-mono' });

export const metadata: Metadata = {
  metadataBase: new URL(`${SITE.url}/`),
  title: { default: SITE.title, template: '%s | Wiki Story V' },
  description: SITE.description,
  icons: { icon: withBase('/favicon.png') },
  openGraph: { type: 'website', siteName: 'Story V', images: [withBase('/images/hero.jpg')] },
};

export const viewport: Viewport = { themeColor: '#0a0c0b' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${geist.variable} ${mono.variable}`} style={{ '--grain': `url(${withBase('/images/grain.png')})`, '--skyline': `url(${withBase('/images/skyline.jpg')})` } as React.CSSProperties}>
      <body>
        <a className="skip" href="#contenu">
          Aller au contenu
        </a>
        <MotionProvider>
          <HideOnStaff>
            <Header />
          </HideOnStaff>
          <main id="contenu">{children}</main>
          <HideOnStaff>
            <Footer />
          </HideOnStaff>
        </MotionProvider>
      </body>
    </html>
  );
}
