"use client";

import React, { useState } from "react";
import { Check, Settings, Compass, Shield, ShoppingCart, Globe, Palette } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Custom Domains */}
      <CustomDomainsFeature />

      {/* 2. Dynamic Layout Builder */}
      <LayoutBuilderFeature />

      {/* 3. Integrated Checkout Flows */}
      <IntegratedCheckoutFeature />

      {/* 4. Global Tax & Payouts */}
      <GlobalTaxFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Custom Domains
// -------------------------------------------------------------
function CustomDomainsFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Domain branding</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Custom Domains
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Connect your brand's unique domain (e.g. store.yourbrand.com) in seconds with automatic SSL generation and edge caching.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Automatic Let's Encrypt SSL provisioning and renewal</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Global CDN edge caching for sub-second page loads</span>
          </div>
        </div>
      </div>

      {/* Right side: DNS Settings mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left font-mono">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans">DNS Settings</span>
            <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-250 px-2 py-0.5 rounded font-sans font-semibold">Verified</span>
          </div>
          <div className="grid grid-cols-4 gap-2 border-b border-zinc-100 pb-2.5 text-zinc-500 font-sans font-semibold">
            <span>Type</span>
            <span>Host</span>
            <span className="col-span-2">Points To</span>
          </div>
          <div className="grid grid-cols-4 gap-2 py-2 text-zinc-850 font-medium">
            <span>CNAME</span>
            <span>store</span>
            <span className="col-span-2 truncate">custom.solifyn.com</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Dynamic Layout Builder
// -------------------------------------------------------------
function LayoutBuilderFeature() {
  const [theme, setTheme] = useState("dark");

  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Customizer UI widget */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left flex gap-6">
            <div className="w-1/2 space-y-3.5 border-r border-zinc-100 pr-4 select-none">
              <span className="text-[10px] text-zinc-400 font-semibold block uppercase tracking-wider">Palette Editor</span>
              <div className="flex gap-2">
                <button
                  onClick={() => setTheme("dark")}
                  className={`w-5 h-5 rounded-full bg-zinc-950 border transition-all ${theme === "dark" ? "ring-2 ring-zinc-500 ring-offset-2 scale-105" : "border-zinc-350"
                    }`}
                />
                <button
                  onClick={() => setTheme("indigo")}
                  className={`w-5 h-5 rounded-full bg-indigo-650 border transition-all ${theme === "indigo" ? "ring-2 ring-indigo-400 ring-offset-2 scale-105" : "border-indigo-200"
                    }`}
                />
                <button
                  onClick={() => setTheme("emerald")}
                  className={`w-5 h-5 rounded-full bg-emerald-500 border transition-all ${theme === "emerald" ? "ring-2 ring-emerald-400 ring-offset-2 scale-105" : "border-emerald-200"
                    }`}
                />
              </div>
              <div className="h-3.5 bg-zinc-100 rounded w-full" />
              <div className="h-3.5 bg-zinc-100 rounded w-4/5" />
            </div>

            <div className="w-1/2 flex items-center justify-center border border-zinc-150 rounded-xl p-4 bg-zinc-50/20">
              <div className="w-full space-y-3 text-center">
                <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center font-sans font-semibold transition-all ${theme === "dark" ? "bg-zinc-950 text-white" :
                  theme === "indigo" ? "bg-indigo-650 text-white" :
                    "bg-emerald-500 text-white"
                  }`}>
                  UI
                </div>
                <div className={`h-2 rounded w-3/4 mx-auto transition-all ${theme === "dark" ? "bg-zinc-950" :
                  theme === "indigo" ? "bg-indigo-650" :
                    "bg-emerald-500"
                  }`} />
                <div className="h-2 bg-zinc-250 rounded w-1/2 mx-auto" />
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">No-code themes</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Dynamic Layout Builder
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Customize checkout styles, colors, and layout grids. Upload high-res images or videos of digital downloads and software previews. Beautiful, minimalist defaults that load instantly.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Palette className="w-4 h-4 text-zinc-955" />
            <span>Tailor headers, buttons, and colors to match your brand style.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Integrated Checkout Flows
// -------------------------------------------------------------
function IntegratedCheckoutFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Unified payments</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Integrated Checkout Flows
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          No redirection required. Checkout happens seamlessly in-page via an elegant overlay, optimized for maximum payment conversion rates.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Interactive modal layers overlay directly on top of product details</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Secure encryption and tokenization without managing PCI forms</span>
          </div>
        </div>
      </div>

      {/* Right side: Mockup of in-app checkout status */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left">
          <div className="flex justify-between items-center mb-4 pb-2 border-b border-zinc-100">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans">Payment gateway status</span>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-emerald-600 font-semibold font-sans">Online</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-8 border border-zinc-200 rounded-lg flex items-center px-3 justify-between bg-zinc-50/20 font-semibold text-zinc-850">
              <span>Card Processing</span>
              <span className="text-emerald-600">Active</span>
            </div>
            <div className="h-8 border border-zinc-200 rounded-lg flex items-center px-3 justify-between bg-zinc-50/20 font-semibold text-zinc-850">
              <span>Mobile Wallets</span>
              <span className="text-emerald-600">Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Global Tax & Payouts
// -------------------------------------------------------------
function GlobalTaxFeature() {
  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Diagram of sales/tax flow */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600 font-mono">
            <span className="text-[10px] text-zinc-400 font-semibold block mb-5 uppercase tracking-wider font-sans">Resell & Settlement Flow</span>

            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3 bg-zinc-50/20 text-left">
                <div className="font-bold text-zinc-950 font-sans">Storefront</div>
                <div className="text-[9px] text-zinc-400 mt-0.5">Purchases occur</div>
              </div>

              <div className="flex items-center justify-center shrink-0">
                <span className="text-indigo-500 font-bold">→</span>
              </div>

              <div className="flex-1 w-full border border-indigo-200 rounded-xl p-3 bg-indigo-50/15 text-left">
                <div className="font-bold text-indigo-950 font-sans">Distributor MoR</div>
                <div className="text-[9px] text-indigo-400 mt-0.5">Instant compliance check</div>
              </div>

              <div className="flex items-center justify-center shrink-0">
                <span className="text-indigo-500 font-bold">→</span>
              </div>

              <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3 bg-zinc-50/20 text-left">
                <div className="font-bold text-zinc-955 font-sans">Seller Wallet</div>
                <div className="text-[9px] text-zinc-400 mt-0.5">Settlement ready</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Settlement automation</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Global Tax & Payouts
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Our integrated partner MoR distributor handles global tax collection, fraud clearing, and compliance, enabling consolidated payouts directly to your bank account.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Shield className="w-4 h-4 text-zinc-955" />
            <span>Failsafe global compliance with single recurring settlements.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
