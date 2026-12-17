"use client";

import React from "react";
import { Check, Users, Settings, DollarSign, Calendar, RefreshCw } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Affiliate Portal */}
      <AffiliatePortalFeature />

      {/* 2. Flexible Commissions */}
      <FlexibleCommissionsFeature />

      {/* 3. Automated Payments */}
      <AutomatedPaymentsFeature />

      {/* 4. Cookie Tracking */}
      <CookieTrackingFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Affiliate Portal
// -------------------------------------------------------------
function AffiliatePortalFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Partner workspace</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Affiliate Portal
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Provide custom dashboard links to affiliates where they can track their refer-clicks, conversion metrics, pending balances, and historic payouts.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Hosted partner dashboards requiring zero developer configuration</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Real-time link click and payout metrics update instantly</span>
          </div>
        </div>
      </div>

      {/* Right side: Portal metrics widget */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600 text-left font-mono">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[10px] text-zinc-400 font-medium block font-sans">Affiliate Balance</span>
              <span className="text-lg font-bold text-zinc-950 block mt-1 tracking-tight">$3,420.50</span>
            </div>
            <span className="text-[10px] font-semibold text-emerald-650 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">Cleared</span>
          </div>
          <div className="mt-4 pt-4 border-t border-zinc-100 flex justify-between text-xs text-zinc-500 font-sans">
            <span>Clicks: 12.4K</span>
            <span>Referrals: 420</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Flexible Commissions
// -------------------------------------------------------------
function FlexibleCommissionsFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Rules builder widget */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left font-mono">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Commission Rules Builder</span>

            <div className="space-y-3 font-sans text-xs">
              <div className="flex justify-between items-center p-2 rounded-lg border border-zinc-100 bg-zinc-50/50">
                <span className="font-semibold text-zinc-800">Tier 1 Referrals</span>
                <span className="text-[10px] font-bold text-indigo-650 bg-indigo-50 border border-indigo-150 px-2 py-0.5 rounded font-mono">20% MRR</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg border border-zinc-100 bg-zinc-50/50">
                <span className="font-semibold text-zinc-800">Flat Referrals</span>
                <span className="text-[10px] font-bold text-emerald-650 bg-emerald-50 border border-emerald-150 px-2 py-0.5 rounded font-mono">10% Flat</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Rule configuration</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Flexible Commissions
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Configure custom payouts based on percentage cuts or flat referral bonuses. Toggle recurring commissions (e.g. 20% of subscription MRR) or one-off checkout rewards.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Settings className="w-4 h-4 text-zinc-955" />
            <span>Adapt commissions to target recurring or direct checkouts.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Automated Payments
// -------------------------------------------------------------
function AutomatedPaymentsFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Auto-payouts</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Automated Payments
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Affiliates are paid monthly on autopilot once they clear minimum balances. We distribute local transfers, minimizing payment fees across border gates.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Consolidated payouts across borders using bank transfers</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Define custom validation delays to prevent payout fraud</span>
          </div>
        </div>
      </div>

      {/* Right side: Payout ledger mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left font-mono">
          <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Payout Schedule Ledger</span>
          <div className="space-y-3 font-mono text-xs">
            <div className="flex justify-between items-center border-b border-zinc-100 pb-2.5">
              <span>Payout ID #019</span>
              <span className="text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-sans font-semibold">Cleared</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Payout ID #020</span>
              <span className="text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-sans font-semibold">Cleared</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Cookie Tracking
// -------------------------------------------------------------
function CookieTrackingFeature() {
  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Timeline flow diagram */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600 font-mono">
            <span className="text-[10px] text-zinc-400 font-semibold block mb-5 uppercase tracking-wider font-sans">Cookie Attribution Flow</span>

            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3 bg-zinc-50/20 text-left">
                <div className="font-bold text-zinc-955 font-sans">Ad Click</div>
                <div className="text-[9px] text-zinc-400 mt-0.5">Referral link active</div>
              </div>
              <div className="text-indigo-500 font-bold">→</div>
              <div className="flex-1 w-full border border-indigo-200 rounded-xl p-3 bg-indigo-50/15 text-left">
                <div className="font-bold text-indigo-950 font-sans">Cookie Tag</div>
                <div className="text-[9px] text-indigo-400 mt-0.5">30-day tracking active</div>
              </div>
              <div className="text-indigo-500 font-bold">→</div>
              <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3 bg-zinc-50/20 text-left">
                <div className="font-bold text-zinc-950 font-sans">Commission</div>
                <div className="text-[9px] text-zinc-400 mt-0.5">Assigned to partner</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Attribution security</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Cookie Tracking
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Persistent referral cookie settings let you specify custom attribution windows (e.g. 30-day or 60-day conversion limits).
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <RefreshCw className="w-4 h-4 text-zinc-955" />
            <span>Robust referral tracking across multiple active campaigns.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
