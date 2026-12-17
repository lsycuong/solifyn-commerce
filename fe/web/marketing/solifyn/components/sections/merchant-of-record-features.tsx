"use client";

import React, { useState } from "react";
import { 
  Check, 
  Globe, 
  ShieldCheck, 
  Terminal, 
  Smartphone,
  Lock
} from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Global Tax Remittance */}
      <TaxRemittanceFeature />

      {/* 2. Localized Payment Gateways */}
      <LocalizedPaymentsFeature />

      {/* 3. Chargeback & Fraud Shield */}
      <FraudShieldFeature />

      {/* 4. Slick Checkout SDK */}
      <CheckoutSdkFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Global Tax Remittance
// -------------------------------------------------------------
function TaxRemittanceFeature() {
  const regions = [
    { id: "de", name: "Germany (EU)", taxRate: 0.19, taxName: "VAT", amount: 49.00 },
    { id: "us", name: "United States (NY)", taxRate: 0.08875, taxName: "Sales Tax", amount: 49.00 },
    { id: "gb", name: "United Kingdom", taxRate: 0.20, taxName: "VAT", amount: 49.00 },
    { id: "jp", name: "Japan", taxRate: 0.10, taxName: "Consumption Tax", amount: 49.00 }
  ];
  
  const [selectedRegion, setSelectedRegion] = useState(regions[0]);

  const taxAmount = selectedRegion.amount * selectedRegion.taxRate;
  const totalAmount = selectedRegion.amount + taxAmount;

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Automated compliance</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-950">
          Global Tax Remittance
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Our integrated partner MoR calculates VAT, GST, and sales tax based on client locations in real time, filing and remitting the collected amounts globally under their distributor registrations.
        </p>
        
        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>No local registrations or tax filings required</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Real-time jurisdiction lookups and tax rate validation</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Unified distributor records keep your business risk-free</span>
          </div>
        </div>
      </div>

      {/* Right side: Minimalist receipt & compliance flow */}
      <div className="lg:col-span-7 w-full flex flex-col items-center justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6">
          {/* Tabs */}
          <div className="flex border-b border-zinc-100 mb-6 pb-1">
            {regions.map((reg) => (
              <button
                key={reg.id}
                onClick={() => setSelectedRegion(reg)}
                className={`pb-2.5 px-3 text-xs font-medium border-b-2 -mb-[5px] transition-all ${
                  selectedRegion.id === reg.id
                    ? "border-zinc-900 text-zinc-950 font-semibold"
                    : "border-transparent text-zinc-400 hover:text-zinc-650"
                }`}
              >
                {reg.name}
              </button>
            ))}
          </div>

          <div className="space-y-6">
            {/* Invoice Breakdown */}
            <div className="space-y-3 text-xs text-zinc-500 font-mono">
              <div className="flex justify-between">
                <span className="font-sans">Subtotal</span>
                <span className="text-zinc-950">${selectedRegion.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-sans flex items-center gap-1 text-zinc-500">
                  <Globe className="w-3.5 h-3.5 text-zinc-400" />
                  {selectedRegion.taxName} ({(selectedRegion.taxRate * 100).toFixed(1)}%)
                </span>
                <span className="text-zinc-950">+${taxAmount.toFixed(2)}</span>
              </div>
              <div className="border-t border-zinc-150 pt-3 flex justify-between text-sm font-bold text-zinc-950">
                <span className="font-sans">Total</span>
                <span className="font-sans font-semibold">${totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Audit log trail */}
            <div className="border-t border-zinc-100 pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-[11px] text-zinc-400">
              <span className="font-mono">Calculated via MoR API</span>
              <div className="flex items-center gap-1.5 font-medium text-zinc-600 bg-zinc-50 border border-zinc-200/60 px-2 py-0.5 rounded">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                <span>Verified Tax Filing</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Localized Payment Gateways
// -------------------------------------------------------------
function LocalizedPaymentsFeature() {
  const methods = [
    { id: "card", name: "Credit Card", fields: ["Card number", "Expiry date", "CVC"] },
    { id: "ideal", name: "iDEAL (NL)", fields: ["Select bank"] },
    { id: "sepa", name: "SEPA Debit", fields: ["IBAN account number", "Account holder name"] },
    { id: "applepay", name: "Apple Pay", fields: ["Express authorization"] }
  ];

  const [activeMethod, setActiveMethod] = useState(methods[0]);

  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Checkout Form */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-[340px] bg-white border border-zinc-200/70 rounded-2xl p-6">
            <div className="flex justify-between items-center pb-3 border-b border-zinc-100 mb-5">
              <span className="text-xs font-semibold text-zinc-500">Secure payment</span>
              <Lock className="w-3.5 h-3.5 text-zinc-400" />
            </div>

            <div className="text-left mb-5">
              <span className="text-xs text-zinc-400">Amount due</span>
              <div className="text-2xl font-bold tracking-tight text-zinc-955 mt-0.5">$29.00 <span className="text-xs font-normal text-zinc-400">USD</span></div>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-1">
                {methods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setActiveMethod(method)}
                    className={`h-8 rounded text-xs font-medium transition-all ${
                      activeMethod.id === method.id
                        ? "bg-zinc-900 text-white"
                        : "border border-zinc-200 text-zinc-500 hover:text-zinc-800 hover:border-zinc-300 bg-white"
                    }`}
                  >
                    {method.id === "applepay" ? "Apple Pay" : method.name.split(" ")[0]}
                  </button>
                ))}
              </div>

              {/* Dynamic form */}
              <div className="bg-zinc-50/50 border border-zinc-150 rounded-xl p-4 min-h-[100px] flex flex-col justify-center">
                {activeMethod.fields.map((field, idx) => (
                  <div key={idx} className="w-full text-left space-y-1 mt-2 first:mt-0">
                    <label className="text-[10px] font-medium text-zinc-400">{field}</label>
                    {field.includes("Select") ? (
                      <select className="w-full h-8 border border-zinc-200 rounded px-2 text-xs bg-white text-zinc-700 outline-none">
                        <option>Rabobank</option>
                        <option>ING Bank</option>
                        <option>ABN AMRO</option>
                      </select>
                    ) : field.includes("Express") ? (
                      <button className="w-full h-8 bg-zinc-950 text-white rounded text-xs font-medium cursor-pointer">
                         Pay
                      </button>
                    ) : (
                      <div className="h-8 border border-zinc-200 rounded bg-white px-2 flex items-center text-xs text-zinc-300">
                        {field === "CVC" ? "•••" : field === "Expiry date" ? "MM / YY" : "•••• •••• •••• ••••"}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Global checkouts</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Localized Payment Gateways
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Through our gateway partners, accept local payment methods (e.g. iDEAL, SEPA, Cards, Mobile Wallets) in 135+ currencies with high checkout authorization rates.
          </p>
          <div className="mt-6 border-l-2 border-zinc-350 pl-4 text-xs text-zinc-500">
            <span>Supports cards, mobile wallets, and direct debit transfers with auto-conversion.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Chargeback & Fraud Shield
// -------------------------------------------------------------
function FraudShieldFeature() {
  const disputes = [
    { id: "tx_9081", desc: "Visa settlement (US)", score: "Low risk (0.01)", status: "Approved" },
    { id: "tx_9082", desc: "Mastercard settlement (DE)", score: "High risk (0.92)", status: "Blocked" }
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Risk mitigation</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-950">
          Chargeback & Fraud Shield
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Our upstream MoR partner handles chargeback disputes, submits legal evidence on your behalf, and absorbs financial risk, with built-in fraud detection blocking high-risk transactions.
        </p>
        <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
          <ShieldCheck className="w-4 h-4 text-zinc-950" />
          <span>Real-time protection activated on all transaction routing.</span>
        </div>
      </div>

      {/* Right side: Minimalist Dashboard */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs font-mono text-zinc-500">
          {/* Header */}
          <div className="flex justify-between items-center pb-3 border-b border-zinc-100 mb-5 select-none">
            <span className="text-[10px] text-zinc-400 font-semibold">Fraud prevention logs</span>
            <span className="text-[10px] text-zinc-500 bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded">
              Active protection
            </span>
          </div>

          {/* Transaction items */}
          <div className="space-y-3">
            {disputes.map((item) => (
              <div key={item.id} className="bg-zinc-50/50 border border-zinc-150 rounded-xl p-3.5 flex flex-col gap-1 text-left">
                <div className="flex justify-between items-center text-[10px]">
                  <span>{item.id}</span>
                  <span className={`font-semibold ${item.status === "Approved" ? "text-zinc-900" : "text-zinc-400"}`}>
                    {item.status}
                  </span>
                </div>
                <div className="text-zinc-800 font-sans font-semibold text-xs mt-0.5">{item.desc}</div>
                <div className="text-[10px] text-zinc-400 mt-0.5">Risk score: {item.score}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Slick Checkout SDK
// -------------------------------------------------------------
function CheckoutSdkFeature() {
  const [hoveredLine, setHoveredLine] = useState<number | null>(null);
  const isComponentHovered = hoveredLine && hoveredLine >= 4 && hoveredLine <= 8;

  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Terminal & Preview */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-lg bg-white border border-zinc-200/80 rounded-2xl p-5 font-mono text-xs">
            {/* Header */}
            <div className="pb-3.5 border-b border-zinc-100 mb-4 select-none text-[10px] text-zinc-400 flex justify-between items-center">
              <span>Checkout SDK wrapper</span>
              <span className="text-zinc-500">index.tsx</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
              {/* Code lines */}
              <div className="md:col-span-7 text-left text-zinc-500 space-y-1 select-none">
                <div 
                  onMouseEnter={() => setHoveredLine(1)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded cursor-pointer transition-colors ${hoveredLine === 1 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  <span className="text-indigo-600 font-medium">import</span> {"{"} SolifynCheckout {"}"} <span className="text-indigo-600 font-medium">from</span> <span className="text-emerald-700">"@solifyn/checkout/react"</span>;
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(2)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded cursor-pointer transition-colors ${hoveredLine === 2 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  <span className="text-indigo-600 font-medium">function</span> <span className="text-zinc-800">Checkout</span>() {"{"}
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(3)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded pl-4 cursor-pointer transition-colors ${hoveredLine === 3 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  <span className="text-indigo-600 font-medium">return</span> (
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(4)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded pl-8 cursor-pointer transition-colors ${hoveredLine === 4 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  &lt;<span className="text-indigo-600 font-medium">SolifynCheckout</span>
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(5)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded pl-12 cursor-pointer transition-colors ${hoveredLine === 5 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  sessionId=<span className="text-emerald-700">"sess_live_..."</span>
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(6)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded pl-12 cursor-pointer transition-colors ${hoveredLine === 6 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  theme=<span className="text-emerald-700">"light"</span>
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(7)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded pl-12 cursor-pointer transition-colors ${hoveredLine === 7 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  onComplete={"{"}onSuccess{"}"}
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(8)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded pl-8 cursor-pointer transition-colors ${hoveredLine === 8 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  /&gt;
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(9)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded pl-4 cursor-pointer transition-colors ${hoveredLine === 9 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  );
                </div>
                <div 
                  onMouseEnter={() => setHoveredLine(10)}
                  onMouseLeave={() => setHoveredLine(null)}
                  className={`p-1 rounded cursor-pointer transition-colors ${hoveredLine === 10 ? "bg-zinc-100 text-zinc-950 font-semibold" : ""}`}
                >
                  {"}"}
                </div>
              </div>

              {/* Minimal preview */}
              <div className="md:col-span-5 flex items-center justify-center bg-zinc-50 border border-zinc-200/50 rounded-xl p-4 min-h-[140px]">
                <div className={`w-full max-w-[120px] bg-white text-zinc-950 rounded-xl p-3 border border-zinc-200 text-left transition-all ${
                  isComponentHovered ? "scale-102 border-zinc-400" : ""
                }`}>
                  <div className="h-3 bg-zinc-150 rounded w-3/4 mb-4" />
                  <div className={`h-6 text-[9px] rounded flex items-center justify-center font-sans font-semibold transition-colors ${
                    isComponentHovered ? "bg-indigo-650 text-white" : "bg-zinc-950 text-white"
                  }`}>
                    Pay with Solifyn
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Developer friendly</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Slick Checkout SDK
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Connect checkout via pre-built hosted links or customize in-app experiences using our React SDK wrappers.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Terminal className="w-4 h-4 text-zinc-950" />
            <span>Ready-made React and JavaScript integration modules.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
