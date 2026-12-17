// app/payments/reporting-and-analytics/page.tsx
import React from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";
import { FeaturesSection } from "@/components/sections/reporting-and-analytics-features";

export const metadata = {
  title: "Reporting & Analytics | Solifyn",
  description: "Gain complete transparency into your SaaS MRR, subscriptions, retention, payouts, and customer lifetime value.",
};

export default function ReportingAndAnalyticsPage() {
  const metricCards = [
    { label: "Average LTV", value: "$420.50", change: "+12.4%", trend: "up" },
    { label: "Net Revenue", value: "$84.2K", change: "+8.2%", trend: "up" },
    { label: "Active Churn", value: "1.8%", change: "-0.4%", trend: "down" },
    { label: "Payout Conversion", value: "99.8%", change: "+0.1%", trend: "up" }
  ];

  return (
    <PageBackbone>
      <Header />

      {/* Hero Section - Center-aligned clean layout */}
      <section className="relative w-full py-20 md:py-32 border-b border-zinc-200/60 overflow-hidden">
        <div className="absolute inset-0 bg-radial-at-t from-zinc-50 via-white to-white pointer-events-none opacity-60" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-955 leading-[1.1] text-center">
            <DiaTextReveal
              text="Real-Time Reporting & Financial Analytics"
              colors={["#22d3ee", "#818cf8", "#f472b6", "#34d399"]}
            />
          </h1>
          <p className="text-zinc-500 text-base md:text-lg font-normal mt-6 max-w-2xl mx-auto leading-relaxed text-center">
            Track MRR, LTV, conversion, and churn metrics dynamically. Access transparent ledger logs and detailed financial reports without setting up external analytics tools.
          </p>
          <div className="mt-8 flex justify-center">
            <a
              href="https://app.solifyn.com/signup"
              className="text-sm font-medium bg-black text-white px-6 py-3 rounded-lg hover:bg-zinc-800 transition-all hover:-translate-y-[1px]"
            >
              Start Analyzing Free
            </a>
          </div>
        </div>
      </section>

      {/* Key Metric Highlights */}
      <section className="w-full py-16 max-w-7xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {metricCards.map((metric, idx) => (
            <div key={idx} className="p-6 rounded-2xl border border-zinc-200/60 relative overflow-hidden bg-white hover:border-zinc-300 transition-colors duration-300">
              <span className="text-[10px] font-semibold text-zinc-400 block">{metric.label}</span>
              <span className="text-2xl md:text-3xl font-light text-zinc-955 mt-2 block tracking-tight">{metric.value || "$84,210"}</span>
              <div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold font-mono">
                <span className={metric.change?.startsWith("+") ? "text-emerald-600" : "text-zinc-500"}>
                  {metric.change}
                </span>
                <span className="text-zinc-400 font-normal">vs last month</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Bento */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Granular Business Intelligence</h2>
          <p className="text-zinc-500 text-sm mt-3 leading-relaxed">
            Gain complete visibility into your checkout metrics, transaction records, and cohort churn analytics without external databases.
          </p>
        </div>

        <FeaturesSection />
      </section>

      <Footer />
    </PageBackbone>
  );
}
