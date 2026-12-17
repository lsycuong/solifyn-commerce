import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { ThemeProvider } from '@/components/layout/ThemeProvider';
import { UserProvider } from '@/context/UserContext';
import { SidebarProvider } from '@/context/SidebarContext';
import AppShell from '@/components/layout/AppShell';
import { QueryProvider } from '@/providers/query-provider';
import { cookies } from 'next/headers';
import { apiFetch } from '@/lib/api-server';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://app.solifyn.com'),
  title: "Solifyn | Dashboard",
  description: "Modern financial management dashboard powered by Solifyn Payments.",
  openGraph: {
    title: "Solifyn | Dashboard",
    description:
      "Modern financial management dashboard powered by Solifyn Payments.",
    url: "https://app.solifyn.com",
    siteName: "Solifyn",
    images: [
      {
        url: "/og-image.png",
        alt: "Solifyn | Dashboard",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    creator: "@solifyn",
    card: "summary_large_image",
    title: "Solifyn | Dashboard",
    description:
      "Modern financial management dashboard powered by Solifyn Payments.",
    images: ["/og-image.png"],
  },
};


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
  const cookieStore = await cookies();
  const initialIsLive = cookieStore.get('solifyn_is_live')?.value !== 'false';
  const initialBusinessId = cookieStore.get(initialIsLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test')?.value || cookieStore.get('solifyn_active_business_id')?.value || null;
  const token = cookieStore.get(initialIsLive ? 'solifyn_token_live' : 'solifyn_token_test')?.value || cookieStore.get('solifyn_token')?.value;

  let user = null;
  if (token) {
    try {
      user = await apiFetch('/auth/me');
    } catch (e) {
      console.error("[Server Root Layout] Error fetching user profile:", e);
    }
  }

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full bg-white dark:bg-[#0d0d0d] font-sans transition-colors">
        <NextIntlClientProvider messages={messages} locale={locale}>
          <ThemeProvider attribute="class" defaultTheme="light">
            <QueryProvider>
              <UserProvider initialUser={user} initialIsLive={initialIsLive} initialActiveBusinessId={initialBusinessId}>
                <SidebarProvider>
                  <AppShell>
                    {children}
                  </AppShell>
                </SidebarProvider>
              </UserProvider>
            </QueryProvider>
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}



