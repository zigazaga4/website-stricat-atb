import Script from "next/script";
import type { Metadata } from "next";
import Image from "next/image";
import { APP_VERSION, VERSION_STRING } from "../config/version";
import { generateMetadata, generateOrganizationSchema, generateSoftwareApplicationSchema, SEO_CONFIG } from "../lib/seo";
import StructuredData from "../components/StructuredData";
import Analytics from "../components/Analytics";
import MainHeader from "../components/MainHeader";
import "./globals.css";
import bgImage from "../../qwertyupkjhgfdsertdmnbvcxjhgfd.png-autosave.png";

export const metadata: Metadata = {
  ...generateMetadata({
    title: SEO_CONFIG.defaultTitle,
    description: SEO_CONFIG.defaultDescription,
    canonical: SEO_CONFIG.siteUrl
  }),
  other: {
    'app-version': APP_VERSION,
    'build-version': VERSION_STRING,
    'application-name': SEO_CONFIG.siteName,
    'apple-mobile-web-app-title': SEO_CONFIG.siteName,
    'msapplication-TileColor': '#1a73e8',
    'theme-color': '#1a73e8',
    'google-site-verification': 'tqTOHbH_c2vjbVQhWYViLZkkv2rK5nwBYsJmzORQhDk'
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const organizationSchema = generateOrganizationSchema();
  const softwareSchema = generateSoftwareApplicationSchema();

  return (
    <html lang="en-GB" itemScope itemType="https://schema.org/WebSite">
      <head>
        <script
          id="chunk-error-handler"
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  function handleChunkError(e) {
                    var isChunkError = false;
                    
                    // Check for ChunkLoadError messages
                    if (e.message && (
                      e.message.indexOf('Loading chunk') !== -1 ||
                      e.message.indexOf('ChunkLoadError') !== -1 ||
                      e.message.indexOf('400') !== -1
                    )) {
                      isChunkError = true;
                    }
                    
                    // Check for Resource loading errors (CSS/JS 400/404)
                    if (e.target && (e.target.tagName === 'LINK' || e.target.tagName === 'SCRIPT')) {
                      isChunkError = true;
                    }

                    if (isChunkError) {
                      console.warn('ChunkLoadError or Resource Failure detected, forcing cache-busted reload...');
                      var lastReload = sessionStorage.getItem('chunk_reload_ts');
                      var now = Date.now();
                      // Prevent infinite loops: only reload if it hasn't happened in the last 5 seconds
                      if (!lastReload || now - parseInt(lastReload) > 5000) {
                        sessionStorage.setItem('chunk_reload_ts', String(now));
                        var url = new URL(window.location.href);
                        url.searchParams.set('t', now);
                        window.location.href = url.toString();
                      }
                    }
                  }
                  
                  // Capture phase (true) is crucial for catching resource loading errors (link/script)
                  window.addEventListener('error', handleChunkError, true);
                  window.addEventListener('unhandledrejection', function(e) {
                    if (e.reason) handleChunkError(e.reason);
                  });
                  console.log('Global ChunkLoadError handler initialized in Head');
                } catch(err) {
                  console.error('Error initializing chunk handler:', err);
                }
              })();
            `,
          }}
        />
        <meta name="app-version" content={APP_VERSION} />
        <meta name="build-version" content={VERSION_STRING} />
        <meta name="cache-control" content="no-cache, no-store, must-revalidate" />
        <meta name="pragma" content="no-cache" />
        <meta name="expires" content="0" />

        {/* Preconnect to external domains for performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Favicon and app icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.json" />

        {/* Schema.org structured data */}
        <StructuredData data={organizationSchema} />
        <StructuredData data={softwareSchema} />
      </head>
      <body
        className={`antialiased relative overflow-x-hidden bg-black`}
        itemScope
        itemType="https://schema.org/WebPage"
      >
        <div 
          className="absolute top-0 right-0 w-[110%] h-screen overflow-hidden pointer-events-none" 
          style={{ 
            zIndex: -1,
            maskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, black 80%, transparent 100%)'
          }}
        >
          <Image
            src={bgImage}
            alt={SEO_CONFIG.defaultTitle}
            priority
            quality={100}
            sizes="100vw"
            style={{ width: '100%', height: 'auto' }}
          />
        </div>
        <div className="relative min-h-screen">
          <Analytics />
          <MainHeader />
          {children}
        </div>
      </body>
    </html>
  );
}
