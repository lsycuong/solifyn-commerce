import React from "react";
import { BentoGrid, BentoCard } from "@/components/ui/bento-grid";
import { Layers, CreditCard, FileText, ShieldCheck } from "lucide-react";

// Lucide-based premium SaaS icons
const BillingIcon = (props: React.ComponentProps<typeof Layers>) => (
  <Layers {...props} strokeWidth={1.8} />
);

const PaymentsIcon = (props: React.ComponentProps<typeof CreditCard>) => (
  <CreditCard {...props} strokeWidth={1.8} />
);

const TaxesIcon = (props: React.ComponentProps<typeof FileText>) => (
  <FileText {...props} strokeWidth={1.8} />
);

const FraudIcon = (props: React.ComponentProps<typeof ShieldCheck>) => (
  <ShieldCheck {...props} strokeWidth={1.8} />
);

const BillingBackground = () => (
  <div className="absolute right-6 bottom-4 w-60 sm:w-64 h-36 bg-white border border-zinc-200/60 rounded-xl p-4 flex flex-col justify-between overflow-hidden opacity-70 group-hover:opacity-100 group-hover:translate-y-[-4px] transition-all duration-500 transform-gpu z-0">
    <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
      <span className="text-[10px] font-medium text-zinc-400 tracking-wider">Metered usage</span>
    </div>
    <div className="space-y-2 mt-2">
      <div className="flex justify-between items-center text-[11px]">
        <span className="text-zinc-500 font-medium">GPT-4o Tokens</span>
        <span className="text-zinc-800 font-bold">842,500</span>
      </div>
      <div className="w-full bg-zinc-100 h-1.5 rounded-full overflow-hidden">
        <div className="bg-zinc-900 h-full w-[84%] rounded-full animate-pulse" />
      </div>
    </div>
    <div className="flex justify-between items-center pt-2 border-t border-zinc-100 text-[9px] text-zinc-400 font-medium">
      <span>Overages: $12.45</span>
      <span>Base: $29.00</span>
    </div>
  </div>
);

const PaymentsBackground = () => (
  <div className="absolute right-4 bottom-4 w-40 sm:w-44 h-36 flex flex-col justify-end gap-3.5 z-0 opacity-75 group-hover:opacity-100 group-hover:translate-y-[-4px] transition-all duration-500 transform-gpu">
    <div className="flex items-center gap-2 translate-x-4">
      <div className="bg-white border border-zinc-200/60 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-zinc-700 flex items-center gap-1.5">
        <span className="w-2 h-2 rounded-full bg-amber-50" /> MasterCard
      </div>
    </div>
    <div className="flex items-center gap-2 translate-x-[-12px]">
      <div className="bg-zinc-950 text-white rounded-lg px-2.5 py-1.5 text-[10px] font-medium flex items-center gap-1.5">
        <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C3.79 16.32 4.67 8.07 9.3 7.82c1.17.06 2.05.67 2.72.67.65 0 1.77-.73 3.19-.58 1.48.06 2.7.59 3.42 1.63-2.92 1.72-2.18 5.75.64 6.9-1.07 2.65-2.2 4.88-3.22 5.84M15.65 6c.55-.73.91-1.72.7-2.7-.91.07-2 .68-2.63 1.44-.55.66-.99 1.68-.74 2.65.99.07 2.02-.54 2.67-1.39" />
        </svg>
        <span>Apple Pay</span>
      </div>
    </div>
    <div className="flex items-center gap-2 translate-x-6">
      <div className="bg-white border border-zinc-200/60 rounded-lg px-2.5 py-1.5 text-[10px] font-bold text-blue-600 flex items-center gap-1">
        Visa
      </div>
    </div>
  </div>
);

const TaxesBackground = () => (
  <div className="absolute right-4 bottom-4 w-44 sm:w-48 h-36 bg-white border border-zinc-200/60 rounded-xl p-3.5 flex flex-col justify-between overflow-hidden opacity-70 group-hover:opacity-100 group-hover:translate-y-[-4px] transition-all duration-500 transform-gpu z-0">
    <div className="text-[9px] font-medium text-zinc-400 tracking-wider border-b border-zinc-100 pb-1.5 flex justify-between items-center">
      <span>Tax exempt invoice</span>
      <span className="text-zinc-600 font-medium">VAT 0%</span>
    </div>
    <div className="space-y-1.5 my-2">
      <div className="flex justify-between text-[10px] text-zinc-600 font-medium">
        <span>SaaS Subscription</span>
        <span className="text-zinc-800">$49.00</span>
      </div>
      <div className="flex justify-between text-[10px] text-zinc-600 border-b border-dashed border-zinc-100 pb-1 font-medium">
        <span>EU VAT (Reverse Charge)</span>
        <span className="text-emerald-600 font-medium">$0.00</span>
      </div>
      <div className="flex justify-between text-[10.5px] font-bold text-zinc-900 pt-0.5">
        <span>Total Remitted</span>
        <span>$49.00</span>
      </div>
    </div>
    <div className="bg-zinc-50 rounded p-1 text-[8px] text-zinc-400 text-center border border-zinc-100 font-medium">
      MoR Partner Network
    </div>
  </div>
);

const FraudBackground = () => (
  <div className="absolute right-6 bottom-4 w-64 sm:w-72 h-36 bg-white border border-zinc-200/60 rounded-xl p-3.5 flex flex-col justify-between overflow-hidden opacity-70 group-hover:opacity-100 group-hover:translate-y-[-4px] transition-all duration-500 transform-gpu z-0">
    <div className="space-y-2 text-[9px] font-mono mt-2 font-medium">
      <div className="flex items-center justify-between text-zinc-500 border-b border-zinc-50 pb-1">
        <span>tx_320f... SEPA Direct Debit</span>
        <span className="text-red-500 font-bold">BLOCKED (98/100)</span>
      </div>
      <div className="flex items-center justify-between text-zinc-500 border-b border-zinc-50 pb-1">
        <span>tx_425f... Card (France)</span>
        <span className="text-red-500 font-bold">BLOCKED (87/100)</span>
      </div>
      <div className="flex items-center justify-between text-zinc-500 border-b border-zinc-50 pb-1">
        <span>tx_984b... Card (United States)</span>
        <span className="text-emerald-600 font-bold">PASSED (2/100)</span>
      </div>
      <div className="flex items-center justify-between text-zinc-500">
        <span>tx_741a... Card (Germany)</span>
        <span className="text-emerald-600 font-bold">PASSED (4/100)</span>
      </div>
    </div>
  </div>
);

export default function ProblemSection() {
  const features = [
    {
      name: "Flexible Billing Engine",
      description: "Manage subscription lifecycles, credit consumption, and overages effortlessly. Solifyn handles metered invoicing and dynamic billing workflows designed for modern AI and SaaS teams.",
      className: "col-span-1 md:col-span-2",
      background: <BillingBackground />,
      Icon: BillingIcon,
    },
    {
      name: "Global Payments Stack",
      description: "Enable checkouts worldwide with localized processing in 135+ currencies. Support cards, digital wallets, and local payment methods with highly optimized success rates.",
      className: "col-span-1 md:col-span-1",
      background: <PaymentsBackground />,
      Icon: PaymentsIcon,
    },
    {
      name: "Automated Tax Compliance",
      description: "Outsource global compliance completely. Our upstream MoR partner calculates, collects, and files global VAT/GST automatically, removing tax risk from your team.",
      className: "col-span-1 md:col-span-1",
      background: <TaxesBackground />,
      Icon: TaxesIcon,
    },
    {
      name: "Advanced Fraud Protection",
      description: "Detect and block suspicious activities instantly. Our real-time machine learning guardrails assess transaction risks, preventing unauthorized charges and reducing dispute rates.",
      className: "col-span-1 md:col-span-2",
      background: <FraudBackground />,
      Icon: FraudIcon,
    },
  ];

  return (
    <div className="w-full bg-white relative py-24 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6 flex flex-col gap-16">
        <div className="max-w-3xl">
          <h3 className="text-3xl sm:text-4xl text-zinc-900 leading-[1.15] mb-6">
            You're shipping AI products. <br />
            <span className="text-zinc-400">Why build billing infrastructure?</span>
          </h3>
          <p className="text-zinc-600 leading-relaxed">
            Credit balances, usage metering, subscriptions, tax compliance, fraud prevention... none of this should slow you down. Solifyn gives you everything in minutes.
          </p>
        </div>

        <BentoGrid>
          {features.map((feature, idx) => (
            <BentoCard key={idx} {...feature} />
          ))}
        </BentoGrid>
      </div>
    </div>
  );
}
