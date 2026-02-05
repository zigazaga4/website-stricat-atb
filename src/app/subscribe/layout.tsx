import { Metadata } from 'next';
import { generateMetadata, PAGE_SEO } from '@/lib/seo';

export const metadata: Metadata = generateMetadata({
  title: PAGE_SEO.creditsPurchase.title,
  description: PAGE_SEO.creditsPurchase.description,
  keywords: PAGE_SEO.creditsPurchase.keywords,
  canonical: PAGE_SEO.creditsPurchase.canonical,
  noIndex: true // User-authenticated page, should not be indexed
});

export default function CreditsPurchaseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
