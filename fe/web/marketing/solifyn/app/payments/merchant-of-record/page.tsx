// app/payments/merchant-of-record/page.tsx

import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";
import { X, Check } from "lucide-react";
import { FeaturesSection } from "@/components/sections/merchant-of-record-features";

export const metadata = {
  title: "Integrated Merchant of Record & Global Payments | Solifyn",
  description: "Sell globally with zero tax or compliance liabilities. Solifyn provides an integrated Merchant of Record and global payments platform for SaaS and digital products.",
};

export default function MerchantOfRecordPage() {
  return (
    <PageBackbone>
      <Header />

      {/* Hero Section - Center-aligned clean layout */}
      <section className="relative w-full py-20 md:py-32 border-b border-zinc-200/60 overflow-hidden">
        <div className="absolute inset-0 bg-radial-at-t from-zinc-50 via-white to-white pointer-events-none opacity-60" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-955 leading-[1.1] text-center">
            <DiaTextReveal
              text="Integrated Merchant of Record & Global Payments"
              colors={["#22d3ee", "#818cf8", "#f472b6", "#34d399"]}
            />
          </h1>
          <p className="text-zinc-500 text-base md:text-lg font-normal mt-6 max-w-2xl mx-auto leading-relaxed text-center">
            Full compliance coverage including global sales tax calculations, local filings, fraud prevention, and seller liability management. We connect you to a Merchant of Record partner network to sell globally on day one.
          </p>
          <div className="mt-8 flex justify-center">
            <a
              href="https://app.solifyn.com/signup"
              className="text-sm font-medium bg-black text-white px-6 py-3 rounded-lg hover:bg-zinc-800 transition-all hover:-translate-y-[1px]"
            >
              Get Started Now
            </a>
          </div>
        </div>
      </section>

      {/* Problem & Solution - Dynamic Side-by-Side Comparison */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">
            Outsource Global Liability
          </h2>
          <p className="text-zinc-500 text-sm mt-3 leading-relaxed">
            Running a global software business requires navigating a complex web of international tax laws. Here is how our integration simplifies your operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          {/* Card 1 - Problem */}
          <div className="p-8 rounded-2xl border border-zinc-200/40 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-radial-at-t from-red-500/5 to-transparent pointer-events-none opacity-50" />
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-red-50/50 border border-red-100 flex items-center justify-center text-red-650">
                <X className="w-4 h-4" strokeWidth={2.5} />
              </div>
              <h3 className="text-base font-semibold text-zinc-900">Traditional Compliance Burden</h3>
            </div>
            <ul className="space-y-4 text-sm text-zinc-500">
              <li className="flex items-start gap-2.5">
                <span className="text-red-500 mt-1 select-none">•</span>
                <span>Register for tax compliance (VAT, GST, Sales Tax) in 50+ countries.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-red-500 mt-1 select-none">•</span>
                <span>Track shifting thresholds and change rates manually based on rules.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-red-500 mt-1 select-none">•</span>
                <span>Submit quarterly filings and pay multiple international tax bureaus.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-red-500 mt-1 select-none">•</span>
                <span>Bear full legal liability for chargebacks, refunds, and financial audits.</span>
              </li>
            </ul>
          </div>

          {/* Card 2 - Solution */}
          <div className="p-8 rounded-2xl border border-zinc-200/80 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-radial-at-t from-emerald-500/5 to-transparent pointer-events-none opacity-50" />
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                <Check className="w-4 h-4" strokeWidth={2.5} />
              </div>
              <h3 className="text-base font-semibold text-zinc-955">The Integrated MoR Route</h3>
            </div>
            <ul className="space-y-4 text-sm text-zinc-650">
              <li className="flex items-start gap-2.5">
                <span className="text-emerald-500 mt-1 select-none">•</span>
                <span>Zero tax registrations needed. Our upstream MoR partner acts as the legal reseller using their tax IDs.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-emerald-500 mt-1 select-none">•</span>
                <span>Real-time calculation & automated tax collections handled by the partner gateway.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-emerald-500 mt-1 select-none">•</span>
                <span>Our upstream MoR partner handles filing and remitting final tax collections globally.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="text-emerald-500 mt-1 select-none">•</span>
                <span>The MoR partner absorbs transaction risks, manages chargebacks, and shields your brand.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Features Bento */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Seamless Legal & Tax Outsourcing</h2>
        </div>

        <FeaturesSection />
      </section>

      {/* Comparison Grid */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Direct Gateway vs Integrated MoR & Global Payments</h2>
        </div>

        <div className="overflow-x-auto max-w-4xl mx-auto border border-zinc-200/60 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200/60">
                <th className="py-5 px-6 text-sm font-semibold text-zinc-400">Features</th>
                <th className="py-5 px-6 text-sm font-semibold text-zinc-955">Standard Payment Gateway</th>
                <th className="py-5 px-6 text-sm font-semibold text-zinc-955">Integrated MoR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 text-sm text-zinc-650">
              <tr>
                <td className="py-4.5 px-6 font-medium text-zinc-900">Sales Tax Calculation</td>
                <td className="py-4.5 px-6 text-zinc-500">Required integration with third-party tools (TaxJar, Stripe Tax)</td>
                <td className="py-4.5 px-6 font-medium text-zinc-955">Calculated automatically out-of-the-box</td>
              </tr>
              <tr>
                <td className="py-4.5 px-6 font-medium text-zinc-900">Tax Filing & Remittance</td>
                <td className="py-4.5 px-6 text-zinc-500">Your company must register, file, and pay in every country</td>
                <td className="py-4.5 px-6 font-medium text-zinc-955">Upstream MoR partner files and remits all sales taxes globally</td>
              </tr>
              <tr>
                <td className="py-4.5 px-6 font-medium text-zinc-900">Chargeback Management</td>
                <td className="py-4.5 px-6 text-zinc-500">You manage, fight disputes, and pay chargeback fees</td>
                <td className="py-4.5 px-6 font-medium text-zinc-955">Upstream MoR partner manages disputes and absorbs chargeback liabilities</td>
              </tr>
              <tr>
                <td className="py-4.5 px-6 font-medium text-zinc-900">Localized Merchant Accounts</td>
                <td className="py-4.5 px-6 text-zinc-500">Requires establishing local business entities for optimal rates</td>
                <td className="py-4.5 px-6 font-medium text-zinc-955">Leverage Solifyn's global partner gateway endpoints</td>
              </tr>
              <tr>
                <td className="py-4.5 px-6 font-medium text-zinc-900">Billing Logic & Subscriptions</td>
                <td className="py-4.5 px-6 text-zinc-500">Requires building custom subscriptions/usage engine</td>
                <td className="py-4.5 px-6 font-medium text-zinc-955">Built-in subscription and usage-metering engine</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <Footer />
    </PageBackbone>
  );
}
