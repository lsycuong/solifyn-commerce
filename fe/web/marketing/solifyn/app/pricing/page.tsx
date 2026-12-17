// app/pricing/page.tsx
import React from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";
import { Check, ChevronDown } from "lucide-react";

export const metadata = {
  title: "Pricing | Solifyn",
  description: "Simple, transaction-based pricing with zero hidden fees. View our Starter and Pro plans.",
};

const PLANS = [
  {
    id: "STARTER",
    name: "Starter",
    badge: "Free",
    price: 0,
    feePercent: "2.6%",
    feeFlat: "$0.35",
    description: "Perfect for startups and builders launching their first product.",
    features: [
      "No monthly subscription cost",
      "2.6% + $0.35 per checkout transaction",
      "All digital storefront features",
      "Standard email & ticket support",
      "Global compliance via MoR partner network",
    ],
    isPopular: false,
  },
  {
    id: "PRO",
    name: "Pro",
    badge: "Most Popular",
    price: 20,
    feePercent: "2.2%",
    feeFlat: "$0.30",
    description: "For growing businesses seeking lower transaction costs and priority support.",
    features: [
      "$20.00 / month flat subscription",
      "2.2% + $0.30 per checkout transaction",
      "All features on Starter",
      "Priority ticket support",
    ],
    isPopular: true,
  },
  /*
  {
    id: "BUSINESS",
    name: "Business",
    badge: "Enterprise",
    price: 100,
    feePercent: "2.2%",
    feeFlat: "$0.35",
    description: "Designed for high-volume platforms needing maximum margins.",
    features: [
      "$100.00 / month flat subscription",
      "2.2% + $0.35 per checkout transaction",
      "All features on Pro",
      "Priority support & dedicated account team",
    ],
    isPopular: false,
  },
  */
];

export default function PricingPage() {
  return (
    <PageBackbone>
      <Header />

      {/* Hero */}
      <section className="relative w-full py-20 md:py-32 border-b border-zinc-200/60 text-center">
        <div className="absolute inset-0 bg-radial-at-t from-zinc-50 via-white to-white pointer-events-none opacity-60" />
        <div className="max-w-3xl mx-auto px-6 relative z-10 flex flex-col items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-955 mt-4 leading-[1.1] text-center">
            <DiaTextReveal
              text="Transparent pricing for global products."
              colors={["#22d3ee", "#818cf8", "#f472b6", "#34d399"]}
            />
          </h1>
          <p className="text-zinc-500 text-base md:text-lg font-normal mt-6 max-w-xl mx-auto leading-relaxed text-center">
            Choose a plan that fits your volume. All plans include global compliance via our integrated Merchant of Record partner network, removing sales tax burdens and liability.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="w-full py-20 max-w-5xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-4xl mx-auto">
          {PLANS.map((plan) => (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between p-8 rounded-2xl border transition-all duration-300
                ${plan.isPopular
                  ? "border-zinc-950 md:-translate-y-2"
                  : "border-zinc-200/80 hover:border-zinc-350"
                }
              `}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-zinc-950">{plan.name}</h3>
                  <span
                    className={`text-[13px] px-2.5 py-0.5 rounded-full border
                      ${plan.isPopular
                        ? "bg-zinc-950 text-white border-zinc-950"
                        : "text-zinc-500 border-zinc-200/80"
                      }
                    `}
                  >
                    {plan.badge}
                  </span>
                </div>
                <p className="text-sm text-zinc-500 mt-3 font-normal leading-relaxed min-h-[48px]">
                  {plan.description}
                </p>

                <div className="mt-6 border-t border-zinc-100 pt-6">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-semibold text-zinc-955">${plan.price}</span>
                    <span className="text-sm text-zinc-400 font-normal">/ month</span>
                  </div>
                  <div className="mt-2.5 text-sm text-zinc-800 font-semibold">
                    {plan.feePercent} + {plan.feeFlat} <span className="text-sm text-zinc-455 font-normal">per transaction</span>
                  </div>
                </div>

                <ul className="mt-8 flex flex-col gap-3.5">
                  {plan.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-zinc-500 font-normal">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" strokeWidth={3} />
                      <span className="leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-zinc-100">
                <a
                  href={`https://app.solifyn.com/signin?plan=${plan.id}`}
                  className={`block w-full py-3 rounded-xl text-sm font-semibold text-center transition-all
                    ${plan.isPopular
                      ? "bg-black text-white hover:bg-zinc-850 shadow-md hover:shadow-lg"
                      : "text-zinc-700 border border-zinc-200/80 hover:bg-zinc-100/50"
                    }
                  `}
                >
                  Get Started
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Frequently Asked Questions */}
      <section className="w-full py-20 max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Questions & Answers</h2>
        </div>

        <div className="flex flex-col gap-4">
          {[
            {
              q: "How does the Merchant of Record partnership work?",
              a: "When a customer buys from your store, our connected partner Merchant of Record acts as the reseller of record. They legally process the payment, calculate and collect sales taxes (VAT, GST, etc.) based on the buyer's location, and handle tax filing and seller liability. Solifyn then routes the funds directly to your dashboard.",
            },
            {
              q: "Are there any setup fees or hidden costs?",
              a: "No. There are no startup fees, monthly minimums (unless on the Pro tier which has a flat $20 monthly cost), or card layout fees. You only pay the defined subscription rate plus transaction costs.",
            },
            {
              q: "What payment methods are supported out of the box?",
              a: "We support major credit cards (Visa, Mastercard, American Express), Apple Pay, Google Pay, and local payment methods depending on customer location (e.g. iDEAL, Bancontact, SEPA, and regional transfers).",
            },
            {
              q: "Can I upgrade or downgrade my plan at any time?",
              a: "Yes, you can change your subscription tier inside your dashboard. Fees are pro-rated and the transaction costs adjust immediately to the new tier rate.",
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
