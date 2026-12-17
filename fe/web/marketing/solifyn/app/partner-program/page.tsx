// app/partner-program/page.tsx
import React from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";
import { Check, ChevronRight, ChevronDown } from "lucide-react";

export const metadata = {
  title: "Partner Program | Solifyn",
  description: "Join the Solifyn Partner Program. Earn recurring commissions for every SaaS or digital business you refer who starts processing through Solifyn.",
};

export default function PartnerProgramPage() {
  const steps = [
    {
      step: "01",
      title: "Get started instantly",
      description: "Sign up and start earning immediately once you access the platform."
    },
    {
      step: "02",
      title: "Share your referral link",
      description: "Incorporate your link in technical documentation, software blog reviews, newsletters, or developer conversations."
    },
    {
      step: "03",
      title: "Earn recurring revenue",
      description: "Get monthly payouts directly as referrals process volume through our compliance-wrapped storefront checkouts."
    }
  ];

  return (
    <PageBackbone>
      <Header />

      {/* Hero */}
      <section className="relative w-full py-20 md:py-32 border-b border-zinc-200/60 overflow-hidden">
        <div className="absolute inset-0 bg-radial-at-t from-zinc-50 via-white to-white pointer-events-none opacity-60" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-955 mt-4 leading-[1.1] text-center">
            <DiaTextReveal
              text="Solifyn Partner Program"
              colors={["#22d3ee", "#818cf8", "#f472b6", "#34d399"]}
            />
          </h1>
          <p className="text-zinc-500 text-base md:text-lg font-normal mt-6 max-w-2xl mx-auto leading-relaxed text-center">
            Help the next generation of SaaS and digital products go live faster, while you earn recurring commission rewards for every referred business.
          </p>
          <div className="mt-8 flex justify-center">
            <a
              href="https://partners.solifyn.com/signup"
              className="text-sm font-medium bg-black text-white px-6 py-3 rounded-lg hover:bg-zinc-800 transition-all shadow-md hover:shadow-lg hover:-translate-y-[1px]"
            >
              Start Earning Now
            </a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">How It Works</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((item, idx) => (
            <div key={idx} className="p-8 rounded-2xl border border-zinc-200/60 hover:border-zinc-300 transition-colors duration-300">
              <span className="text-sm font-semibold text-zinc-400 font-mono">Step {item.step}</span>
              <h3 className="text-base font-semibold text-zinc-950 mt-4">{item.title}</h3>
              <p className="text-sm text-zinc-500 mt-2.5 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits Grid */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="p-8 rounded-2xl border border-zinc-200/40">
            <h3 className="text-lg font-semibold text-zinc-955 mb-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Why Partners Choose Solifyn
            </h3>
            <ul className="flex flex-col gap-4">
              {[
                "Helps your network monetise globally in under 5 minutes",
                "Recurring payouts, earn every month your referrals process payments",
                "Transparent dashboards for referral tracking",
                "Ready-to-use marketing assets and co-branded materials",
                "Dedicated affiliate support and additional bonuses for top performers",
              ].map((benefit, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-zinc-650 font-normal">
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" strokeWidth={3} />
                  <span className="leading-relaxed">{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-8 rounded-2xl border border-zinc-200/40">
            <h3 className="text-lg font-semibold text-zinc-955 mb-6 flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              The Partner Perks
            </h3>
            <ul className="flex flex-col gap-4">
              {[
                "Instant partner setup with transparent dashboards",
                "Access to reporting and analytics for each referral",
                "Co-marketing opportunities (webinars, case studies, spotlights)",
                "Access to showcase Solifyn branding elements",
                "Bonus incentives for high-performing partners",
              ].map((perk, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-zinc-650 font-normal">
                  <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" strokeWidth={3} />
                  <span className="leading-relaxed">{perk}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQs */}
      <section className="w-full py-20 max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-950 mt-3 tracking-tight">Frequently Asked Questions</h2>
        </div>

        <div className="flex flex-col gap-4">
          {[
            {
              q: "Who can join the partner program?",
              a: "Anyone with an audience or network of digital businesses, SaaS founders, or AI-native products. Typical partners include agencies, community leads, and SaaS consultants.",
            },
            {
              q: "When and how do I get paid?",
              a: "Commissions are paid out once a month after your referred merchant has been actively processing payments for at least 30 days. The minimum payout threshold is $50.00 USD.",
            },
            {
              q: "How do I track referrals?",
              a: "You will receive access to our dedicated partner portal where you can monitor link clicks, signups, converted customers, active volumes, and pending payouts in real time.",
            },
            {
              q: "Can I refer my own business or existing customers?",
              a: "No. Referral commission rewards apply strictly to new customer signups. You cannot refer your own business entity or any company you are directly affiliated with.",
            },
            {
              q: "Is there a cap on referrals?",
              a: "No, earnings are completely unlimited. You earn commission rewards for the first 6 months for each new business created through your referral link.",
            },
          ].map((faq, idx) => (
            <details
              key={idx}
              className="group border border-zinc-200/60 rounded-2xl p-6 [&_summary::-webkit-details-marker]:hidden transition-all duration-300 hover:border-zinc-300"
            >
              <summary className="flex items-center justify-between cursor-pointer focus:outline-none">
                <h4 className="text-sm font-semibold text-zinc-950">{faq.q}</h4>
                <span className="ml-1.5 flex-shrink-0 rounded-full bg-zinc-100 p-1.5 text-zinc-900 transition duration-300 group-open:-rotate-180">
                  <ChevronDown className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              </summary>
              <p className="mt-4 text-sm leading-relaxed text-zinc-500 font-normal border-t border-zinc-100 pt-4">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <Footer />
    </PageBackbone>
  );
}
