"use client";

import React, { useState } from "react";
import { Check, Settings, RefreshCw, AlertCircle, ArrowUpRight, TrendingUp } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Self-Service Customer Portal */}
      <SelfServicePortalFeature />

      {/* 2. Smart Prorations */}
      <SmartProrationsFeature />

      {/* 3. Free Trials & Alerts */}
      <FreeTrialsFeature />

      {/* 4. Smart Dunning & Recovery */}
      <SmartDunningFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Self-Service Customer Portal
// -------------------------------------------------------------
function SelfServicePortalFeature() {
  const [activeTab, setActiveTab] = useState("subscription");

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">User autonomy</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Self-Serve Customer Portal
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Empower your users to manage their billing details, view past payment history, download invoice PDFs, and upgrade or cancel plans on their own. Saves customer support hours.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Ready-made, fully hosted customer portal with branding options</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Zero-code setup links to drop into your app dashboard</span>
          </div>
        </div>
      </div>

      {/* Right side: Mockup of Self Service Portal */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500">
          <div className="flex justify-between items-center pb-3 border-b border-zinc-100 mb-5">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans">Billing Portal</span>
            <span className="text-[10px] text-zinc-600 bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded font-mono">active_sess_abc123</span>
          </div>

          <div className="flex gap-2 border-b border-zinc-100 pb-3 mb-4">
            {["subscription", "payment"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-1.5 px-3 text-xs font-semibold border-b-2 -mb-[13px] transition-all capitalize ${activeTab === tab ? "border-zinc-900 text-zinc-950" : "border-transparent text-zinc-400"
                  }`}
              >
                {tab === "subscription" ? "My Subscription" : "Payment Methods"}
              </button>
            ))}
          </div>

          {activeTab === "subscription" ? (
            <div className="space-y-4 text-left">
              <div className="flex justify-between items-center">
                <div>
                  <div className="font-bold text-zinc-950 text-sm">Pro Subscription</div>
                  <div className="text-zinc-400 text-[10px] mt-0.5">Next billing date: July 15, 2026</div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-zinc-900 font-bold">$49.00/mo</div>
                </div>
              </div>
              <div className="flex gap-2.5 pt-2">
                <button className="text-[10px] font-semibold bg-zinc-950 text-white px-3.5 py-2 rounded-lg transition-colors hover:bg-zinc-850">
                  Upgrade Plan
                </button>
                <button className="text-[10px] font-semibold border border-zinc-200 text-zinc-600 px-3.5 py-2 rounded-lg transition-colors hover:bg-zinc-50">
                  Cancel Plan
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 text-left">
              <div className="flex justify-between items-center border border-zinc-150 rounded-xl p-3 bg-zinc-50/20">
                <span className="font-semibold text-zinc-800">Visa ending in 4242</span>
                <span className="text-[10px] text-zinc-400">Primary</span>
              </div>
              <button className="text-[10px] font-semibold border border-zinc-200 text-zinc-650 px-3.5 py-2 rounded-lg transition-colors hover:bg-zinc-50">
                Add Payment Method
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Smart Prorations
// -------------------------------------------------------------
function SmartProrationsFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Prorations table */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs font-mono text-zinc-500">
            <div className="pb-3 border-b border-zinc-100 mb-4 text-left select-none">
              <span className="text-[10px] text-zinc-400 font-semibold font-sans">Upgrade Calculation</span>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between py-1 text-zinc-500">
                <span className="font-sans">Pro Tier Cost</span>
                <span>$50.00</span>
              </div>
              <div className="flex justify-between py-1.5 text-emerald-600 bg-emerald-50/30 px-2 rounded-lg">
                <span className="font-sans font-semibold">Remaining Credit (unused days)</span>
                <span>-$15.00</span>
              </div>
              <div className="border-t border-zinc-100 pt-2.5 flex justify-between font-bold text-zinc-950 text-sm">
                <span className="font-sans">Total Due Now</span>
                <span className="text-indigo-650">$35.00</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Prorated adjustments</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Smart Prorations
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Upgrading middle of the month? Our system calculates remaining days and applies credits automatically without causing billing shocks.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <ArrowUpRight className="w-4 h-4 text-zinc-950" />
            <span>Handles downward or upward changes seamlessly.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Free Trials & Alerts
// -------------------------------------------------------------
function FreeTrialsFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Retention safety</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Free Trials & Alerts
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Add free testing periods to any plan. Configure payment collection before trials or opt for credit-card-free signups with custom notification reminders.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Pre-expiration notifications keep subscribers informed</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Increases card-on-file trust with timely renewal notifications</span>
          </div>
        </div>
      </div>

      {/* Right side: Timeline diagram */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600">
          <span className="text-[10px] text-zinc-400 font-semibold block mb-6 uppercase tracking-wider">Trial Timeline</span>

          <div className="relative py-4">
            <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-zinc-100 -translate-y-1/2" />
            <div className="relative flex justify-between">
              {/* Point 1 */}
              <div className="flex flex-col items-center bg-white px-2 relative z-10">
                <div className="w-3 h-3 rounded-full bg-zinc-950 border-4 border-white ring-1 ring-zinc-900" />
                <span className="text-[10px] font-bold text-zinc-900 mt-2 font-mono">Day 01</span>
                <span className="text-[9px] text-zinc-400 font-sans mt-0.5">Trial Start</span>
              </div>

              {/* Point 2 */}
              <div className="flex flex-col items-center bg-white px-2 relative z-10">
                <div className="w-3 h-3 rounded-full bg-amber-500 border-4 border-white ring-1 ring-amber-400" />
                <span className="text-[10px] font-bold text-amber-700 mt-2 font-mono">Day 11</span>
                <span className="text-[9px] text-amber-600 font-sans mt-0.5">Alert Sent</span>
              </div>

              {/* Point 3 */}
              <div className="flex flex-col items-center bg-white px-2 relative z-10">
                <div className="w-3 h-3 rounded-full bg-emerald-500 border-4 border-white ring-1 ring-emerald-400" />
                <span className="text-[10px] font-bold text-emerald-700 mt-2 font-mono">Day 14</span>
                <span className="text-[9px] text-emerald-600 font-sans mt-0.5">Convert Plan</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Smart Dunning & Recovery
// -------------------------------------------------------------
function SmartDunningFeature() {
  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Dunning Logs */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 font-mono">
            <div className="flex justify-between items-center pb-3 border-b border-zinc-100 mb-4 select-none">
              <span className="text-[10px] text-zinc-400 font-semibold font-sans">Payment Recovery</span>
              <span className="text-[10px] text-emerald-600 font-semibold font-sans flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> 84% recovery
              </span>
            </div>

            <div className="space-y-2 text-left font-mono">
              <div className="flex justify-between text-zinc-400">
                <span>Recovered Sales</span>
                <span className="text-zinc-950 font-bold">$2,480.00</span>
              </div>
              <div className="border-t border-zinc-100 pt-2.5 flex justify-between items-center">
                <span className="font-sans text-[10px]">Retry Policy</span>
                <span className="text-[10px] font-semibold text-indigo-650 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded">
                  Exponential backoff
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Churn reduction</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Smart Dunning & Recovery
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Automatically retry failed card payments with smart exponential retries. Send custom payment renewal alerts to recover lost MRR before cancellation.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <AlertCircle className="w-4 h-4 text-zinc-950" />
            <span>Configurable retry frequencies and custom email alerts.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
