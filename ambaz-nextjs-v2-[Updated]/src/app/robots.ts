import type { MetadataRoute } from 'next';

// Local preview is not a published website. No sitemap or indexation yet.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', disallow: '/' } };
}
