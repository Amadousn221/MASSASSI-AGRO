import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/massassi/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/home/', '/boutique-fashion/', '/car-accessories/', '/elegant-fashion/', '/footwear/', '/furniture/', '/grocery/', '/headphones/', '/jewellery/', '/lipstain/', '/megastore/', '/nutrition/', '/pet-food/', '/phone-case/', '/pizza/', '/plant-garden/', '/skin-care/', '/smart-watches/', '/sneaker/', '/cart', '/checkout', '/wishlist', '/compare', '/login', '/register', '/reset-password', '/blog', '/collections/', '/pages/careers', '/pages/store-location', '/commande', '/favoris', '/en/order', '/en/favorites', '/en/news'],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
