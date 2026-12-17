import { Metadata } from 'next';
import Script from 'next/script';
import AffiliateTracker from './AffiliateTracker';
import { Suspense } from 'react';

export async function generateMetadata({ params }: { params: Promise<{ subdomain: string }> }): Promise<Metadata> {
  const { subdomain } = await params;
  
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const res = await fetch(`${apiUrl}/user/theme/${subdomain}`, { 
      next: { revalidate: 1, tags: [`user-${subdomain}`] } 
    });
    
    if (!res.ok) return { title: 'Storefront Not Found' };
    const merchant = await res.json();
    
    // SEO Logic
    const displayName = merchant.storeName || subdomain;
    const finalTitle = merchant.pageTitle || `${displayName.toUpperCase()} | Official Storefront`;
    const finalDesc = merchant.seoDescription || `Browse and purchase premium digital products from ${displayName}.`;
    
    // Determine the root domain
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || "solifyn.com";
    const protocol = process.env.NODE_ENV === "development" ? "http" : "https";
    const fullUrl = `${protocol}://${subdomain}.${rootDomain}`;

    return {
      title: finalTitle,
      description: finalDesc,
      robots: {
        index: true,
        follow: true,
        nocache: true,
        googleBot: {
          index: true,
          follow: true,
          'max-video-preview': -1,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      },
      alternates: {
        canonical: fullUrl,
      },
      icons: {
        icon: merchant.faviconUrl ? `${merchant.faviconUrl}?v=${Date.now()}` : '/favicon.ico',
        apple: merchant.faviconUrl ? `${merchant.faviconUrl}?v=${Date.now()}` : '/apple-touch-icon.png',
      },
      openGraph: {
        title: finalTitle,
        description: finalDesc,
        url: fullUrl,
        siteName: displayName,
        images: merchant.seoImage ? [{ url: merchant.seoImage, width: 1200, height: 630, alt: finalTitle }] : [],
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title: finalTitle,
        description: finalDesc,
        images: merchant.seoImage ? [merchant.seoImage] : [],
      }
    };
  } catch (error) {
    return {
      title: `${subdomain} | Official Storefront`,
      description: `Browse and purchase premium digital products from ${subdomain} powered by Solifyn.`,
      robots: { index: true, follow: true },
    };
  }
}

export default async function SubdomainLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ subdomain: string }>;
}) {
  const { subdomain } = await params;
  
  // Fetch merchant data for tracking IDs
  console.log(`[StorefrontLayout] Rendering layout for subdomain: ${subdomain}`);
  let merchant = null;
  try {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    console.log(`[StorefrontLayout] Fetching theme from: ${apiUrl}/user/theme/${subdomain}`);
    const res = await fetch(`${apiUrl}/user/theme/${subdomain}`, { 
      next: { revalidate: 1, tags: [`user-${subdomain}`] } 
    });
    console.log(`[StorefrontLayout] Fetch result status: ${res.status}`);
    if (res.ok) merchant = await res.json();
  } catch (e) {
    console.error(`[StorefrontLayout] Fetch error:`, e);
  }

  return (
    <>
      <Suspense fallback={null}>
        <AffiliateTracker subdomain={subdomain} />
      </Suspense>

      {/* Fix for iFrameSizer console error in development/subdomains */}
      <Script id="iframe-resizer-config" strategy="afterInteractive">
        {`window.iFrameResizer = { checkOrigin: false };`}
      </Script>

      {/* Google Analytics (gtag.js) */}
      {merchant?.googleAnalyticsId && (
        <>
          <Script
             src={`https://www.googletagmanager.com/gtag/js?id=${merchant.googleAnalyticsId}`}
             strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
             {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${merchant.googleAnalyticsId}', {
                  page_path: window.location.pathname,
                });
             `}
          </Script>
        </>
      )}

      {/* Google Tag Manager */}
      {merchant?.googleTagManagerId && (
        <Script id="google-tag-manager" strategy="afterInteractive">
          {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${merchant.googleTagManagerId}');
          `}
        </Script>
      )}

      {/* Meta Pixel (Facebook Pixel) */}
      {merchant?.metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${merchant.metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}

      <div className="min-h-screen bg-transparent">
        {children}
      </div>
    </>
  );
}
