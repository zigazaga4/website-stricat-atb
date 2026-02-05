import { MetadataRoute } from 'next';
import { SEO_CONFIG } from '@/lib/seo';
import { advantages } from '@/data/advantages';
import { featureDetails } from '@/data/features';
import { marketDetails } from '@/data/markets';
import { styleDetails } from '@/data/styles';
import { experienceDetails } from '@/data/experiences';
import { useCaseDetails } from '@/data/use-cases';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SEO_CONFIG.siteUrl;
  const currentDate = new Date().toISOString();

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/enterprise-solutions`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/try-it-free`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/contact-us`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/simulator`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms-and-conditions`,
      lastModified: currentDate,
      changeFrequency: 'yearly',
      priority: 0.5,
    },
  ];

  // Pricing pages
  const pricingPages: MetadataRoute.Sitemap = ['20', '50', '100'].map((price) => ({
    url: `${baseUrl}/pricing/${price}`,
    lastModified: currentDate,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // Feature pages
  const featurePages: MetadataRoute.Sitemap = Object.keys(featureDetails).map((slug) => ({
    url: `${baseUrl}/features/${slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // Advantage pages
  const advantagePages: MetadataRoute.Sitemap = advantages.map((adv) => ({
    url: `${baseUrl}/advantages/${adv.slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // Market solution pages
  const marketPages: MetadataRoute.Sitemap = Object.keys(marketDetails).map((slug) => ({
    url: `${baseUrl}/solutions/market/${slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  // Trading style solution pages
  const stylePages: MetadataRoute.Sitemap = Object.keys(styleDetails).map((slug) => ({
    url: `${baseUrl}/solutions/style/${slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  // Experience solution pages
  const experiencePages: MetadataRoute.Sitemap = Object.keys(experienceDetails).map((slug) => ({
    url: `${baseUrl}/solutions/experience/${slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  // Use Case solution pages
  const useCasePages: MetadataRoute.Sitemap = Object.keys(useCaseDetails).map((slug) => ({
    url: `${baseUrl}/solutions/use-case/${slug}`,
    lastModified: currentDate,
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  return [
    ...staticPages,
    ...pricingPages,
    ...featurePages,
    ...advantagePages,
    ...marketPages,
    ...stylePages,
    ...experiencePages,
    ...useCasePages,
  ];
}
