import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "lenis/dist/lenis.css";
import "./globals.css";
import SmoothScrollProvider from "@/components/providers/smooth-scroll-provider";
import AgentReadyProvider from "@/components/providers/agent-ready-provider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://solifyn.com'),
  title: "Billing & Payments Platform | Solifyn",
  description:
    "The Billing & Payments Platform for AI-First Companies. From usage metering to subscriptions and global payments. Monetize without building infrastructure.",
  openGraph: {
    title: "Billing & Payments Platform | Solifyn",
    description:
      "The Billing & Payments Platform for AI-First Companies. From usage metering to subscriptions and global payments. Monetize without building infrastructure.",
    url: "https://solifyn.com",
    siteName: "Solifyn",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Billing & Payments Platform | Solifyn",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    creator: "@solifyn",
    card: "summary_large_image",
    title: "Billing & Payments Platform | Solifyn",
    description:
      "The Billing & Payments Platform for AI-First Companies. From usage metering to subscriptions and global payments. Monetize without building infrastructure.",
    images: ["/og-image.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="api-catalog" href="/.well-known/api-catalog" type="application/linkset+json" />
        <link rel="service-doc" href="https://docs.solifyn.com" />
        <link rel="openid-configuration" href="/.well-known/openid-configuration" />
        <link rel="oauth-authorization-server" href="/.well-known/oauth-authorization-server" />
      </head>
      <body className="min-h-full flex flex-col overflow-x-hidden">
        <AgentReadyProvider>
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </AgentReadyProvider>
      </body>
    </html>
  );
}

