import { Metadata } from 'next';
import { generateMetadata, generateWebPageSchema, generateContactPageSchema, PAGE_SEO } from '@/lib/seo';
import StructuredData from '@/components/StructuredData';

export const metadata: Metadata = generateMetadata({
  title: PAGE_SEO.contact.title,
  description: PAGE_SEO.contact.description,
  keywords: PAGE_SEO.contact.keywords,
  canonical: PAGE_SEO.contact.canonical
});

export default function ContactUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const webPageSchema = generateWebPageSchema(
    PAGE_SEO.contact.title,
    PAGE_SEO.contact.description,
    PAGE_SEO.contact.canonical,
    [
      { name: 'Home', url: 'https://justhemis.com' },
      { name: 'Contact Us', url: 'https://justhemis.com/contact-us' }
    ]
  );

  const contactSchema = generateContactPageSchema();

  return (
    <>
      <StructuredData data={webPageSchema} />
      <StructuredData data={contactSchema} />
      {children}
    </>
  );
}
