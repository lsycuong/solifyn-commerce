import React from "react";
import { notFound } from "next/navigation";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import LegalLayout from "@/components/legal/legal-layout";
import LegalProse from "@/components/legal/legal-prose";

// Static mapping of MDX imports to ensure flawless Turbopack/Webpack analysis and static compilation
const docImports: Record<string, () => Promise<{ default: React.ComponentType<any> }>> = {
  "terms-of-service": () => import("@/content/legal/terms-of-service.mdx"),
  "privacy-policy": () => import("@/content/legal/privacy-policy.mdx"),
  "buyer-terms": () => import("@/content/legal/buyer-terms.mdx"),
  "seller-terms": () => import("@/content/legal/seller-terms.mdx"),
  "earnings-terms": () => import("@/content/legal/earnings-terms.mdx"),
  "developer-terms": () => import("@/content/legal/developer-terms.mdx"),
  "community-guidelines": () => import("@/content/legal/community-guidelines.mdx"),
  "prohibited-products-and-services": () => import("@/content/legal/prohibited-products-and-services.mdx"),
  "youth-safety-policy": () => import("@/content/legal/youth-safety-policy.mdx"),
};

const LEGAL_METADATA: Record<string, { title: string; metaTitle: string; description: string; lastUpdated: string }> = {
  "terms-of-service": {
    title: "Terms of Service",
    metaTitle: "Terms of Service | Solifyn",
    description: "Read Solifyn's Terms of Service for using our payment gateway and merchant of record solutions.",
    lastUpdated: "June 3, 2026",
  },
  "privacy-policy": {
    title: "Privacy Policy",
    metaTitle: "Privacy Policy | Solifyn",
    description: "Learn how Solifyn collects, uses, and protects your personal and transaction data.",
    lastUpdated: "June 3, 2026",
  },
  "buyer-terms": {
    title: "Buyer Terms",
    metaTitle: "Buyer Terms | Solifyn",
    description: "Terms and conditions applicable to buyers purchasing digital or physical products via Solifyn payments.",
    lastUpdated: "June 3, 2026",
  },
  "seller-terms": {
    title: "Seller Terms",
    metaTitle: "Seller Terms | Solifyn",
    description: "Agreement outlining distributor models, merchant obligations, and seller guidelines for Solifyn merchants.",
    lastUpdated: "June 3, 2026",
  },
  "earnings-terms": {
    title: "Earnings Terms",
    metaTitle: "Earnings Terms | Solifyn",
    description: "Terms detailing payouts, reserve policies, processing cycles, and balance settlements on Solifyn.",
    lastUpdated: "June 3, 2026",
  },
  "developer-terms": {
    title: "Developer API License and Terms",
    metaTitle: "Developer API License and Terms | Solifyn",
    description: "Rules for building integrations, using checkout SDKs, querying APIs, and managing webhooks.",
    lastUpdated: "June 3, 2026",
  },
  "community-guidelines": {
    title: "Community Guidelines",
    metaTitle: "Community Guidelines | Solifyn",
    description: "Ethical standards, user conduct, and interaction expectations for developers and sellers using Solifyn.",
    lastUpdated: "June 3, 2026",
  },
  "prohibited-products-and-services": {
    title: "Prohibited Products & Services",
    metaTitle: "Prohibited Products & Services | Solifyn",
    description: "List of restricted goods, unlawful industries, and banned business types on the Solifyn network.",
    lastUpdated: "June 3, 2026",
  },
  "youth-safety-policy": {
    title: "Youth Safety Policy",
    metaTitle: "Youth Safety Policy | Solifyn",
    description: "Age restrictions, child safety compliance, and safety standards for sellers and platform users.",
    lastUpdated: "June 3, 2026",
  },
};

type Params = Promise<{ slug: string }>;

interface LegalPageProps {
  params: Params;
}

// Pre-render all 11 paths at build time
export async function generateStaticParams() {
  return Object.keys(LEGAL_METADATA).map((slug) => ({
    slug,
  }));
}

// Generate dynamic SEO metadata
export async function generateMetadata({ params }: LegalPageProps) {
  const { slug } = await params;
  const meta = LEGAL_METADATA[slug];

  if (!meta) {
    return {};
  }

  return {
    title: meta.metaTitle,
    description: meta.description,
    openGraph: {
      title: meta.metaTitle,
      description: meta.description,
      type: "website",
    },
    twitter: {
      card: "summary",
      title: meta.metaTitle,
      description: meta.description,
    },
  };
}

export default async function LegalPage({ params }: LegalPageProps) {
  const { slug } = await params;
  const meta = LEGAL_METADATA[slug];
  const importFn = docImports[slug];

  // If slug is not in metadata or loader registries, trigger 404
  if (!meta || !importFn) {
    notFound();
  }

  let DocContent;
  try {
    const mdxModule = await importFn();
    DocContent = mdxModule.default;
  } catch (err) {
    console.error(`Failed to load MDX content for slug: ${slug}`, err);
    notFound();
  }

  return (
    <PageBackbone>
      <Header />

      <LegalLayout>
        <div className="animate-fade-in">
          <div className="mb-8 border-b border-zinc-200/60 pb-6">
            <h1 className="text-3xl font-medium text-zinc-950 tracking-tight mb-2">
              {meta.title}
            </h1>
            <p className="text-[14px] text-zinc-600 font-normal">
              Last updated: {meta.lastUpdated}
            </p>
          </div>

          <LegalProse>
            <DocContent />
          </LegalProse>
        </div>
      </LegalLayout>

      <Footer />
    </PageBackbone>
  );
}
