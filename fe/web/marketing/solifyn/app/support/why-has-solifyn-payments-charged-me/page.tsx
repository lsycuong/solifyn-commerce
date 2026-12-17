import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";

export const metadata = {
  title: "Why Do I Have a Charge from Solifyn? | Support",
  description: "Learn why Solifyn Payments or SOLIFYN_BUSINESSNAME appears on your billing statement and how to manage your purchase.",
};

export default function WhyChargedPage() {
  return (
    <PageBackbone>
      <Header />

      <section className="relative w-full py-16 md:py-24 border-b border-zinc-200/60 bg-zinc-50/10">
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center justify-center">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight text-zinc-955 mt-4 leading-[1.1] text-center">
            <DiaTextReveal
              text="Why Do I Have a Charge from SOLIFYN?"
              colors={["#22d3ee", "#818cf8", "#f472b6", "#34d399"]}
            />
          </h1>
          <p className="text-zinc-500 text-sm md:text-base mt-6 leading-relaxed max-w-2xl font-normal text-center">
            If your statement shows a charge from <strong>Solifyn Payments</strong> or <strong>SOLIFYN_BUSINESSNAME</strong>, this page will clarify what it is for, how to cancel the subscription, or how to request a refund.
          </p>

          <div className="mt-8 flex flex-wrap gap-3.5 justify-center">
            <a
              href="https://solifyn.com/customer-portal"
              className="text-sm font-semibold bg-black text-white px-5 py-3 rounded-lg hover:bg-zinc-800 transition-all shadow-md hover:shadow-lg"
            >
              Look up purchase on Customer Portal
            </a>
            <a
              href="mailto:support@solifyn.com"
              className="text-sm font-semibold border border-zinc-200 text-zinc-700 px-5 py-3 rounded-lg hover:bg-zinc-50/50 transition-colors"
            >
              Email Customer Support
            </a>
          </div>
        </div>
      </section>

      {/* Main FAQ contents */}
      <section className="w-full py-20 max-w-4xl mx-auto px-6">
        <div className="flex flex-col gap-12">
          <div className="space-y-3">
            <h2 className="text-xl font-semibold text-zinc-955">What is Solifyn?</h2>
            <p className="text-sm text-zinc-500 leading-relaxed font-normal">
              Solifyn is a distribution partner and reseller layer built on top of a global Merchant of Record (MoR) infrastructure. Our partner MoR network handles global checkouts, payment processing, tax compliance (VAT, GST, and state sales taxes), and subscription lifecycles. When purchasing from these merchants, the partner MoR network acts as the Merchant of Record. They process transactions and issue the final receipt.
            </p>
          </div>

          <div className="border-t border-zinc-100 pt-10 space-y-3">
            <h2 className="text-xl font-semibold text-zinc-955">Why do I see a charge from solifyn.com?</h2>
            <p className="text-sm text-zinc-500 leading-relaxed font-normal">
              A charge on your card statement containing <strong>Solifyn</strong> or the merchant's name means you purchased a digital product via our reseller network. Our partner MoR network legally resells the product to you and remits the appropriate sales tax to local tax authorities.
            </p>
          </div>

          <div className="border-t border-zinc-100 pt-10 space-y-3">
            <h2 className="text-xl font-semibold text-zinc-955">What exactly has Solifyn charged me for?</h2>
            <p className="text-sm text-zinc-500 leading-relaxed font-normal">
              Since our partner MoR network acts as the legal reseller on behalf of multiple software products, the charge corresponds to your digital purchase. You will have received an email receipt from <strong>receipts@solifyn.com</strong> with an invoice PDF detailing the product name, cost, and tax. If you cannot find this receipt, look up the charge using our Customer Portal.
            </p>
          </div>

          <div className="border-t border-zinc-100 pt-10 space-y-3">
            <h2 className="text-xl font-semibold text-zinc-950">How do I cancel a subscription?</h2>
            <p className="text-sm text-zinc-500 leading-relaxed font-normal">
              If the charge is a recurring subscription fee and you wish to terminate it, you have two options:
            </p>
            <ol className="list-decimal pl-5 mt-3 text-sm text-zinc-500 flex flex-col gap-3 font-normal">
              <li>
                Visit our <a href="https://solifyn.com/customer-portal" className="text-zinc-900 underline font-medium">Customer Portal</a>, log in, navigate to the <strong>Subscriptions</strong> tab, select your plan, and click cancel.
              </li>
              <li>
                Contact the support email listed in your transaction receipt or email <a href="mailto:support@solifyn.com" className="text-zinc-900 underline font-medium">support@solifyn.com</a> directly with your details.
              </li>
            </ol>
          </div>

          <div className="border-t border-zinc-100 pt-10 space-y-3">
            <h2 className="text-xl font-semibold text-zinc-950">How do I request a refund?</h2>
            <p className="text-sm text-zinc-500 leading-relaxed font-normal">
              Refund policies are set by individual merchants. If you need a refund, locate the merchant's support email inside your transaction receipt and contact them. Once approved, the refund will be automatically processed by Solifyn and returned to your original payment card within 3-5 business days.
            </p>
          </div>

          <div className="border-t border-zinc-100 pt-10 space-y-3">
            <h2 className="text-xl font-semibold text-zinc-950">Is it safe to pay through Solifyn?</h2>
            <p className="text-sm text-zinc-500 leading-relaxed font-normal">
              Yes. All transactions are securely processed through Whop's payment gateway. Whop completely handles payment security, encryption, and PCI-DSS compliance, and card data is never processed or stored on our servers.
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </PageBackbone>
  );
}
