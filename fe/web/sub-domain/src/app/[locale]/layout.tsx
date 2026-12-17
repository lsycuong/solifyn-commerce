import type { Metadata } from "next";
import "../globals.css";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://store.solifyn.com'),
  title: "Solifyn | Storefront",
  description: "Modern financial management dashboard powered by Solifyn Payments.",
  openGraph: {
    title: "Solifyn | Storefront",
    description:
      "Modern financial management dashboard powered by Solifyn Payments.",
    url: "https://store.solifyn.com",
    siteName: "Solifyn",
    images: [
      {
        url: "/og-image.png",
        alt: "Solifyn | Storefront",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    creator: "@solifyn",
    card: "summary_large_image",
    title: "Solifyn | Storefront",
    description:
      "Modern financial management dashboard powered by Solifyn Payments.",
    images: ["/og-image.png"],
  },
};


import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { Toaster } from "sonner";

export default async function RootLayout({
  children,
  params
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full bg-white dark:bg-[#0d0d0d] transition-colors">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem
            disableTransitionOnChange
          >
            {children}
            <Toaster position="top-right" richColors closeButton />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

