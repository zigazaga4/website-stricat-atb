import { Metadata } from 'next';
import { generateMetadata, generateWebPageSchema, generateDownloadPageSchema, PAGE_SEO } from '@/lib/seo';
import StructuredData from '@/components/StructuredData';

export const metadata: Metadata = generateMetadata({
  title: PAGE_SEO.tryItFree.title,
  description: PAGE_SEO.tryItFree.description,
  keywords: PAGE_SEO.tryItFree.keywords,
  canonical: PAGE_SEO.tryItFree.canonical
});

export default function TryItFreeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const webPageSchema = generateWebPageSchema(
    PAGE_SEO.tryItFree.title,
    PAGE_SEO.tryItFree.description,
    PAGE_SEO.tryItFree.canonical,
    [
      { name: 'Home', url: 'https://justhemis.com' },
      { name: 'Download', url: 'https://justhemis.com/try-it-free' }
    ]
  );

  const downloadSchema = generateDownloadPageSchema();

  return (
    <>
      <StructuredData data={webPageSchema} />
      <StructuredData data={downloadSchema} />
      {children}
    </>
  );
}
