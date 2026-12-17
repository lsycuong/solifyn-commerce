import React from "react";
import { NumberTicker } from "@/components/ui/number-ticker";

export default function GlobalMetrics() {
  const metrics = [
    { value: 100, suffix: "+", decimalPlaces: 0, label: "Payment methods", desc: "Cards, bank transfers, Apple Pay, Google Pay, and local wallets." },
    { value: 200, suffix: "+", decimalPlaces: 0, label: "Countries & territories", desc: "Sell globally with zero compliance hurdles or entity setup." },
    { value: 30, suffix: "+", decimalPlaces: 0, label: "Languages supported", desc: "Sleek localized checkout flows that optimize conversions." },
    { value: 100, suffix: "%", decimalPlaces: 0, label: "Hybrid catalog", desc: "Sell software, digital license keys, SaaS, and physical goods side-by-side." },
    { value: 99.99, suffix: "%", decimalPlaces: 2, label: "Uptime SLA", desc: "Reliable global processing infrastructure designed for high-throughput scale." },
  ];

  return (
    <div className="w-full bg-white py-24 border-b border-zinc-200 relative">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h3 className="text-3xl sm:text-4xl font-normal text-zinc-900 leading-tight">
            Go Global Without <br />
            <span className="text-zinc-400">the Regulatory Complexity</span>
          </h3>
          <p className="text-sm text-zinc-600 mt-4">
            Deploy digital licenses, SaaS, and physical products globally. Instantly compliant and monetization-ready.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-8 border-y border-zinc-200/50 py-12">
          {metrics.map((met, idx) => (
            <div key={idx} className="flex flex-col justify-start text-left">
              <span className="text-4xl sm:text-5xl font-light text-zinc-900 tracking-tight inline-flex items-baseline">
                <NumberTicker value={met.value} decimalPlaces={met.decimalPlaces} />
                <span className="text-zinc-650 font-normal ml-0.5">{met.suffix}</span>
              </span>
              <span className="text-sm font-medium text-zinc-955 mt-4 mb-2">
                {met.label}
              </span>
              <span className="text-sm text-zinc-600/80 leading-relaxed">
                {met.desc}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
