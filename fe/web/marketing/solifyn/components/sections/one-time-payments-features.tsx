"use client";

import React, { useState } from "react";
import { Check, CreditCard, Globe, RefreshCw, Tag, Gift } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Localized Methods */}
      <LocalizedMethodsFeature />

      {/* 2. Adaptive Currency Conversion */}
      <AdaptiveCurrencyFeature />

      {/* 3. Automated Shipping & Fulfillment Sync */}
      <FulfillmentSyncFeature />

      {/* 4. Promo Codes & Discounts */}
      <PromoCodesFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Localized Methods
// -------------------------------------------------------------
function LocalizedMethodsFeature() {
  const methods = [
    { id: "apple", name: " Pay", type: "Express wallet" },
    { id: "card", name: "Credit Cards", type: "Visa, Mastercard, Amex" },
    { id: "google", name: "G Pay", type: "Express wallet" },
    { id: "ideal", name: "iDEAL", type: "Direct bank transfer" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Global reach</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Localized Payment Methods
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Maximize conversion by offering credit cards, Apple Pay, Google Pay, iDEAL, Bancontact, and local bank transfers for all virtual and physical purchases.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Increase conversion by offering options preferred by local markets</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Fully secure express checkout integrations out of the box</span>
          </div>
        </div>
      </div>

      {/* Right side: Mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500">
          <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block mb-4">Available Gateways</span>
          <div className="grid grid-cols-2 gap-3">
            {methods.map((method) => (
              <div
                key={method.id}
                className="h-14 border border-zinc-200/80 rounded-xl p-3 flex flex-col justify-between items-start bg-zinc-50/20 hover:border-zinc-300 transition-all cursor-default"
              >
                <span className="font-semibold text-zinc-950 text-xs">{method.name}</span>
                <span className="text-[9px] text-zinc-400">{method.type}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Adaptive Currency Conversion
// -------------------------------------------------------------
function AdaptiveCurrencyFeature() {
  const currencies = [
    { code: "USD", name: "US Dollar (Default)", amount: "$49.00" },
    { code: "EUR", name: "Euro Conversion", amount: "€45.00" },
    { code: "JPY", name: "Japanese Yen", amount: "¥7,400" },
  ];

  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Local Currencies list */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs font-mono text-zinc-500">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4">Adaptive Pricing Display</span>
            <div className="space-y-3">
              {currencies.map((c, idx) => (
                <div key={c.code} className={`flex justify-between items-center pb-2.5 last:pb-0 ${idx < currencies.length - 1 ? "border-b border-zinc-100" : ""}`}>
                  <span className="font-sans font-medium text-zinc-650">{c.name}</span>
                  <span className={`font-mono font-semibold ${idx === 0 ? "text-zinc-600" : "text-indigo-600"}`}>{c.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Localization</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Adaptive Currency Conversion
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Present prices dynamically in your customer's local currency based on IP address detection. Reduces checkout abandonment by removing conversion anxiety.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Globe className="w-4 h-4 text-zinc-950" />
            <span>Support pricing localized in 135+ currencies automatically.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Automated Shipping & Fulfillment Sync
// -------------------------------------------------------------
function FulfillmentSyncFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Fulfillment flow</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Fulfillment Integration
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Deliver digital keys instantly or capture verified shipping addresses at checkout. Automatically synchronize physical order data with Printify or custom logistics webhooks to trigger immediate warehouse fulfillment.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Automatic shipping address verification and zip code matching</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Webhooks and SDK hooks for instant digital asset releases</span>
          </div>
        </div>
      </div>

      {/* Right side: Sync flow diagram */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600">
          <span className="text-[10px] text-zinc-400 font-semibold block mb-5 uppercase tracking-wider">Fulfillment Lifecycle</span>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4 font-mono">
            {/* Step 1 */}
            <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3.5 bg-zinc-50/30 text-left">
              <div className="text-[10px] text-zinc-400 font-sans font-semibold">Step 01</div>
              <div className="text-zinc-900 font-bold font-sans mt-1">Order Created</div>
              <div className="text-[9px] text-zinc-400 mt-0.5">Checkout completed</div>
            </div>

            {/* Arrow */}
            <div className="flex items-center justify-center shrink-0">
              <span className="text-indigo-500 text-lg font-bold">→</span>
            </div>

            {/* Step 2 */}
            <div className="flex-1 w-full border border-indigo-200 rounded-xl p-3.5 bg-indigo-50/15 text-left">
              <div className="text-[10px] text-indigo-400 font-sans font-semibold">Step 02</div>
              <div className="text-indigo-950 font-bold font-sans mt-1">Sync Engine</div>
              <div className="text-[9px] text-indigo-400 mt-0.5">Webhook fired</div>
            </div>

            {/* Arrow */}
            <div className="flex items-center justify-center shrink-0">
              <span className="text-indigo-500 text-lg font-bold">→</span>
            </div>

            {/* Step 3 */}
            <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3.5 bg-zinc-50/30 text-left">
              <div className="text-[10px] text-zinc-400 font-sans font-semibold">Step 03</div>
              <div className="text-zinc-900 font-bold font-sans mt-1">Fulfilled</div>
              <div className="text-[9px] text-zinc-400 mt-0.5">Logistics notified</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Promo Codes & Discounts
// -------------------------------------------------------------
function PromoCodesFeature() {
  const [applied, setApplied] = useState(false);
  const [code, setCode] = useState("SAVINGS20");

  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Interactive Coupon Form widget */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500">
            <span className="text-[10px] text-zinc-400 font-semibold block mb-4 uppercase tracking-wider">Apply Promotion Code</span>

            <div className="flex gap-2.5">
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="h-9 border border-zinc-200 rounded-lg px-3.5 font-mono text-zinc-800 w-2/3 bg-zinc-50/15 font-medium outline-none focus:border-zinc-350"
                placeholder="PROMOCODE"
                disabled={applied}
              />
              <button
                onClick={() => setApplied(!applied)}
                className={`text-xs font-semibold px-4 rounded-lg w-1/3 transition-colors ${applied
                    ? "bg-zinc-100 border border-zinc-250 text-zinc-500"
                    : "bg-zinc-950 text-white hover:bg-zinc-850"
                  }`}
              >
                {applied ? "Remove" : "Apply"}
              </button>
            </div>

            {applied && (
              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-emerald-800 text-left font-sans flex items-start gap-2 animate-fadeIn">
                <Check className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" strokeWidth={2.5} />
                <div>
                  <div className="font-semibold text-xs">Promo code applied successfully</div>
                  <div className="text-[10px] text-emerald-600 mt-0.5">20% discount will be applied to your final subtotal.</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Incentives</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Promo Codes & Discounts
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Launch flash sales or target groups with flexible percentage or flat-discount coupons, easily configurable in the dashboard.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Tag className="w-4 h-4 text-zinc-950" />
            <span>Apply customizable restrictions by products, dates, or uses.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
