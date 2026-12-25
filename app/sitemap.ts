import type { MetadataRoute } from 'next';
import { getDocs } from '@/lib/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['/', '/actualites/', '/guides/', '/wiki/', '/recrutements/', '/faq/'];
  const docs = [...getDocs('wiki'), ...getDocs('guides'), ...getDocs('actualites')].map((d) => d.href);
  return [...pages, ...docs].map((href) => ({ url: `${SITE.url}${href}` }));
}
