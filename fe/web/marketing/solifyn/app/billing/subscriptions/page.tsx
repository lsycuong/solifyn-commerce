// app/billing/subscriptions/page.tsx
import React from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { FeaturesSection } from "@/components/sections/subscriptions-features";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";

export const metadata = {
  title: "Subscription Billing | Solifyn",
  description: "Run recurring plans, manage upgrades, prorations, and subscription lifecycles with integrated partner MoR distributor compliance and global localized payment methods.",
};

export default function SubscriptionsPage() {
  return (
    <PageBackbone>
      <Header />

      {/* Hero Section - Center-aligned clean layout */}
      <section className="relative w-full py-20 md:py-32 border-b border-zinc-200/60 overflow-hidden">
        <div className="absolute inset-0 bg-radial-at-t from-zinc-50 via-white to-white pointer-events-none opacity-60" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-955 leading-[1.1] text-center">
            <DiaTextReveal
              text="Subscription Billing, Reimagined"
              colors={["#22d3ee", "#818cf8", "#f472b6", "#34d399"]}
            />
          </h1>
          <p className="text-zinc-500 text-base md:text-lg font-normal mt-6 max-w-2xl mx-auto leading-relaxed text-center">
            Run recurring plans, manage upgrades, prorations, and subscription lifecycles. Integrated partner MoR distributor compliance handles tax calculation and filing, alongside global localized payment methods.
          </p>
          <div className="mt-8 flex justify-center">
            <a
              href="https://app.solifyn.com/signup"
              className="text-sm font-medium bg-black text-white px-6 py-3 rounded-lg hover:bg-zinc-800 transition-all"
            >
              Start Recurring Plans
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Powerful Recurring Billing Features</h2>
          <p className="text-zinc-500 text-sm mt-3 leading-relaxed">
            Everything you need to automate billing logic, collect recurring payments, and optimize subscriber retention.
          </p>
        </div>

        <FeaturesSection />
      </section>

      <Footer />
    </PageBackbone>
  );
}
