"use client";

import React, { useState } from "react";
import { Check, Edit2, Tag, Calendar, BarChart2 } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Usage Limits & Timing */}
      <UsageLimitsFeature />

      {/* 2. Adaptive Types */}
      <AdaptiveTypesFeature />

      {/* 3. Subscription Recurring Adjustments */}
      <SubscriptionAdjustmentsFeature />

      {/* 4. Campaign Analytics */}
      <CampaignAnalyticsFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Usage Limits & Timing
// -------------------------------------------------------------
function UsageLimitsFeature() {
  const [claims, setClaims] = useState(350);

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Scarcity controls</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Usage Limits & Timing
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Set hard limit caps on overall claims (e.g. limit to the first 500 redemptions) or restrict usage to one single code redeem per customer email. Automatically expire promotions on calendar dates.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Set total usage limits or single-use per email constraints</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Specify custom expiration dates for calendar-locked sales</span>
          </div>
        </div>
      </div>

      {/* Right side: Progress Bar mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left font-mono">
          <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Usage Cap Limit</span>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs font-sans">
              <span className="font-semibold text-indigo-750 bg-indigo-50 border border-indigo-100 rounded px-2 py-0.5 font-mono">
                {claims} / 500 Claims
              </span>
            </div>
            <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-indigo-650 h-full rounded-full transition-all duration-300"
                style={{ width: `${(claims / 500) * 100}%` }}
              />
            </div>

            <div className="pt-2">
              <button
                onClick={() => claims < 500 && setClaims(claims + 25)}
                className="text-[9px] font-semibold border border-zinc-200 text-zinc-650 bg-white hover:bg-zinc-50 px-2.5 py-1.5 rounded transition-all"
              >
                Claim Coupon
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Adaptive Types
// -------------------------------------------------------------
function AdaptiveTypesFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Invoice adjustment widget */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs font-mono text-zinc-500 text-left">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Discount Invoice Detail</span>

            <div className="space-y-3">
              <div className="flex justify-between text-zinc-600">
                <span className="font-sans">Regular Price</span>
                <span>$49.00</span>
              </div>
              <div className="flex justify-between text-rose-600 bg-rose-50/30 p-2.5 border border-rose-100 rounded-xl">
                <span className="font-sans font-semibold">Coupon (20% off)</span>
                <span>-$9.80</span>
              </div>
              <div className="border-t border-zinc-100 pt-3 flex justify-between font-bold text-zinc-950 text-sm">
                <span className="font-sans">Final Total</span>
                <span className="text-indigo-650 font-bold">$39.20</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Coupon variables</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Adaptive Types
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Toggle between percentage reductions (e.g. 15% off) and absolute cash value discounts (e.g. $10 off). Configures cleanly under any currency.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Tag className="w-4 h-4 text-zinc-955" />
            <span>Support flat deductions, percentages, or custom calculations.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Subscription Recurring Adjustments
// -------------------------------------------------------------
function SubscriptionAdjustmentsFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Billing options</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Subscription Adjustments
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Choose whether a coupon applies to the first invoice only, applies to a fixed number of billing cycles (e.g. 3 months), or applies permanently.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Select temporary or lifetime discount durations per user subscription</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Prorates automatically if customers switch tiers middle of a coupon cycle</span>
          </div>
        </div>
      </div>

      {/* Right side: Timeline diagram */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600">
          <span className="text-[10px] text-zinc-400 font-semibold block mb-6 uppercase tracking-wider">Coupon Duration (e.g. 2 Months)</span>

          <div className="relative py-4">
            <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-zinc-100 -translate-y-1/2" />
            <div className="relative flex justify-between">
              {/* Month 1 */}
              <div className="flex flex-col items-center bg-white px-2 relative z-10">
                <div className="w-3 h-3 rounded-full bg-indigo-650 border-4 border-white ring-1 ring-indigo-500" />
                <span className="text-[10px] font-bold text-indigo-750 mt-2 font-mono">Month 01</span>
                <span className="text-[9px] text-indigo-600 font-sans mt-0.5">Discount ($10)</span>
              </div>

              {/* Month 2 */}
              <div className="flex flex-col items-center bg-white px-2 relative z-10">
                <div className="w-3 h-3 rounded-full bg-indigo-650 border-4 border-white ring-1 ring-indigo-500" />
                <span className="text-[10px] font-bold text-indigo-750 mt-2 font-mono">Month 02</span>
                <span className="text-[9px] text-indigo-600 font-sans mt-0.5">Discount ($10)</span>
              </div>

              {/* Month 3 */}
              <div className="flex flex-col items-center bg-white px-2 relative z-10">
                <div className="w-3 h-3 rounded-full bg-zinc-350 border-4 border-white ring-1 ring-zinc-300" />
                <span className="text-[10px] font-bold text-zinc-700 mt-2 font-mono">Month 03</span>
                <span className="text-[9px] text-zinc-400 font-sans mt-0.5">Full Price ($20)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Campaign Analytics
// -------------------------------------------------------------
function CampaignAnalyticsFeature() {
  const campaigns = [
    { code: "SUMMER50", claims: 1120, status: "Active" },
    { code: "LAUNCH20", claims: 3490, status: "Active" },
    { code: "WINTER10", claims: 150, status: "Expired" },
  ];

  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Analytics ledger */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 font-mono text-left">
            <span className="text-[10px] text-zinc-400 font-semibold block mb-4 uppercase tracking-wider font-sans">Campaign Claims Ledger</span>
            <div className="space-y-2.5">
              {campaigns.map((c) => (
                <div key={c.code} className="flex justify-between items-center pb-2.5 border-b border-zinc-100 last:border-0 last:pb-0">
                  <div>
                    <span className="font-bold text-zinc-950 font-sans">{c.code}</span>
                    <span className="text-[9px] text-zinc-400 ml-2 font-sans">{c.status}</span>
                  </div>
                  <span className="font-semibold text-indigo-650">{c.claims.toLocaleString()} claims</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Marketing statistics</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Campaign Analytics
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Monitor the performance of your marketing campaigns. Identify which discount codes generate the highest volume and analyze conversion lifts directly from the dashboard.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <BarChart2 className="w-4 h-4 text-zinc-955" />
            <span>Trace marketing campaign conversions back to specific checkouts.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
