"use client";

import React, { useState } from "react";
import { Check, Edit2, Code, Mail, Shield, ShieldCheck, ToggleLeft } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Isolated Storefront Branding */}
      <IsolatedBrandingFeature />

      {/* 2. Distinct API Configurations */}
      <DistinctApiFeature />

      {/* 3. Custom Customer Emails */}
      <CustomEmailsFeature />

      {/* 4. Unified Financial Ledger */}
      <UnifiedLedgerFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Isolated Storefront Branding
// -------------------------------------------------------------
function IsolatedBrandingFeature() {
  const [selectedBrand, setSelectedBrand] = useState("saas");

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Brand control</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Isolated Storefront Branding
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Configure unique logo assets, primary colors, custom domains, and support email channels for each brand. Customers see a completely tailored experience, unaware of your unified backend.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Switch brands instantly from a single admin panel dropdown</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Complete white-label capability including custom checkout links</span>
          </div>
        </div>
      </div>

      {/* Right side: Interactive Brand Selector mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left">
          <span className="text-[10px] text-zinc-400 font-semibold block mb-4 uppercase tracking-wider">Switch Active Brand</span>
          <div className="space-y-3">
            <button
              onClick={() => setSelectedBrand("saas")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                selectedBrand === "saas"
                  ? "border-indigo-200 bg-indigo-50/15 text-indigo-950 font-bold"
                  : "border-zinc-150 hover:border-zinc-250 bg-white"
              }`}
            >
              <span>SaaS Application (Primary)</span>
              {selectedBrand === "saas" && <span className="w-2.5 h-2.5 rounded-full bg-indigo-650" />}
            </button>

            <button
              onClick={() => setSelectedBrand("plugin")}
              className={`w-full flex items-center justify-between p-3.5 rounded-xl border transition-all ${
                selectedBrand === "plugin"
                  ? "border-indigo-200 bg-indigo-50/15 text-indigo-950 font-bold"
                  : "border-zinc-150 hover:border-zinc-250 bg-white"
              }`}
            >
              <span>Plugin Extension Store</span>
              {selectedBrand === "plugin" && <span className="w-2.5 h-2.5 rounded-full bg-indigo-650" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Distinct API Configurations
// -------------------------------------------------------------
function DistinctApiFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: API endpoints config panel */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 font-mono text-left">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">API Webhooks</span>
            <div className="space-y-4 font-mono text-xs">
              <div>
                <span className="text-zinc-400 block mb-1.5 font-sans">Active Webhook Destination</span>
                <div className="h-9 border border-zinc-200 rounded-lg px-3 flex items-center text-zinc-950 bg-zinc-50/10 truncate font-mono">
                  https://api.brand.com/webhook
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Isolation</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Distinct API Configurations
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Generate independent API access keys and configure distinct webhook destinations. Events are isolated, preventing inter-brand logic pollution.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Code className="w-4 h-4 text-zinc-955" />
            <span>Separate environments for developer testing and deployment.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Custom Customer Emails
// -------------------------------------------------------------
function CustomEmailsFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Communications</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Custom Customer Emails
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Keep communications separate. Customize receipts, billing portal alerts, and renewal notifications using brand-specific email layouts and domains.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Customize email domains (e.g. billing@yourbrand.com)</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>HTML templates with dynamic variables mapping brand attributes</span>
          </div>
        </div>
      </div>

      {/* Right side: Email receipt preview */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left">
          <div className="border-b border-zinc-100 pb-3 mb-3">
            <span className="text-zinc-400 block text-[10px] font-semibold uppercase tracking-wider">Sender Domain</span>
            <span className="text-zinc-950 font-bold text-xs mt-1 block">noreply@brand.solifyn.com</span>
          </div>
          <div className="space-y-1">
            <span className="text-zinc-400 block text-[10px] font-semibold uppercase tracking-wider">Subject</span>
            <span className="text-zinc-850 font-medium text-xs leading-snug">Order #9081 Payout receipt ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Unified Financial Ledger
// -------------------------------------------------------------
function UnifiedLedgerFeature() {
  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Settlement ledger */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 font-mono text-left">
            <span className="text-[10px] text-zinc-400 font-semibold block mb-4 uppercase tracking-wider font-sans">Split Settlements</span>
            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
                <span className="text-zinc-650 font-sans border border-zinc-200/50 bg-zinc-50 px-2 py-0.5 rounded">SaaS App</span>
                <span className="text-zinc-900 font-bold">+$8,420.00</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-zinc-650 font-sans border border-zinc-200/50 bg-zinc-50 px-2 py-0.5 rounded">Plugins Store</span>
                <span className="text-zinc-900 font-bold">+$1,190.50</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Administration</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Unified Financial Ledger
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Keep the admin simple. All revenues are consolidated into one dashboard for payout tracking, fee aggregation, and bank payouts.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <ShieldCheck className="w-4 h-4 text-zinc-955" />
            <span>Consolidated payouts directly to your primary bank account.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
