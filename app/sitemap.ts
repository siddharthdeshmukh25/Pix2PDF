import type { MetadataRoute } from 'next';
import { SITE_URL, tools } from '@/lib/tools';

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date('2026-12-03');

  const pages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: updated, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE_URL}/tools`, lastModified: updated, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE_URL}/about`, lastModified: updated, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/contact`, lastModified: updated, changeFrequency: 'yearly', priority: 0.4 },
    { url: `${SITE_URL}/privacy`, lastModified: updated, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: updated, changeFrequency: 'yearly', priority: 0.3 },
  ];

  return [
    ...pages,
    ...tools.map((tool) => ({
      url: `${SITE_URL}/tools/${tool.slug}`,
      lastModified: updated,
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),
  ];
}
