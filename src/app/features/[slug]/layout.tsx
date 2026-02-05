import { Metadata } from 'next';
import { generateMetadata as genMeta, generateFeatureSEO, generateWebPageSchema, generateServiceSchema } from '@/lib/seo';
import { featureDetails } from '@/data/features';
import StructuredData from '@/components/StructuredData';

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const feature = featureDetails[slug];
  if (!feature) return {};
  const seo = generateFeatureSEO(slug, feature.title, feature.content.substring(0, 150));
  return genMeta({
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    canonical: seo.canonical
  });
}

export function generateStaticParams() {
  return Object.keys(featureDetails).map((slug) => ({ slug }));
}

export default async function FeatureLayout({ children, params }: LayoutProps) {
  const { slug } = await params;
  const feature = featureDetails[slug];

  if (!feature) {
    return <>{children}</>;
  }

  const webPageSchema = generateWebPageSchema(
    `${feature.title} | AllTradeBot AI Trading Features`,
    feature.content.substring(0, 155),
    `https://alltradebot.com/features/${slug}`,
    [
      { name: 'Home', url: 'https://alltradebot.com' },
      { name: 'Features', url: 'https://alltradebot.com' },
      { name: feature.title, url: `https://alltradebot.com/features/${slug}` }
    ]
  );

  const serviceSchema = generateServiceSchema(
    feature.title,
    feature.content.substring(0, 200)
  );

  return (
    <>
      <StructuredData data={webPageSchema} />
      <StructuredData data={serviceSchema} />
      {children}
    </>
  );
}
