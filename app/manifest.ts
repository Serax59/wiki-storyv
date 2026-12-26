import type { MetadataRoute } from 'next';
import { SITE, withBase } from '@/lib/site';

export const dynamic = 'force-static';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Wiki Story V',
    short_name: SITE.name,
    description: SITE.description,
    lang: 'fr',
    start_url: withBase('/'),
    scope: withBase('/'),
    display: 'browser',
    background_color: '#0B0D0C',
    theme_color: '#0B0D0C',
    icons: [
      { src: withBase('/favicon.png'), sizes: '192x192', type: 'image/png' },
      { src: withBase('/icon.png'), sizes: '512x512', type: 'image/png' },
      { src: withBase('/logo-masque.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
