import { Metadata } from 'next';
import { redirect } from 'next/navigation';

export const metadata: Metadata = {
  title: 'AllTradeBot Presentations - Development Only',
  description: 'Interactive presentations showcasing AllTradeBot AI features - Development Mode Only',
  robots: 'noindex, nofollow, noarchive, nosnippet', // Prevent indexing of presentation pages
};

export default function PresentationsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Server-side check for development mode
  if (process.env.NODE_ENV !== 'development') {
    redirect('/');
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Development Mode Warning Banner */}
      <div className="bg-yellow-500 text-black px-4 py-2 text-center text-sm font-medium">
        🚧 DEVELOPMENT MODE ONLY - This page is not accessible in production
      </div>
      {children}
    </div>
  );
}
