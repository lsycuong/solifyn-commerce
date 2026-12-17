"use client";

import React, { useState } from "react";
import { 
  Check, 
  Smartphone, 
  Layers, 
  Database, 
  FileText,
  Lock
} from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Embeddable Modal Checkout */}
      <EmbeddableModalFeature />

      {/* 2. Hosted Checkout Links */}
      <HostedLinksFeature />

      {/* 3. Checkout Fields & Data */}
      <CheckoutFieldsFeature />

      {/* 4. Global Tax & Distributor MoR */}
      <GlobalTaxFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Embeddable Modal Checkout
// -------------------------------------------------------------
function EmbeddableModalFeature() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">In-app conversion</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Embeddable Modal Checkout
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Trigger our elegant overlay modal without directing customers away from your product landing page. Maintains session flow and yields higher payment conversions.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Overlays directly on your site via a simple HTML or React trigger</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Preserves landing page context to maximize checkout intent</span>
          </div>
        </div>
      </div>

      {/* Right side: Browser Mockup with triggerable modal */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 relative overflow-hidden min-h-[220px] flex flex-col justify-between">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100 mb-4 select-none">
            <span className="text-[10px] text-zinc-400 font-mono">yourwebsite.com</span>
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-200" />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-200" />
            </div>
          </div>

          {/* Site background mockup */}
          <div className="flex-1 flex flex-col justify-center items-center py-6 relative">
            <div className="text-center space-y-3">
              <h5 className="text-sm font-semibold text-zinc-800">Premium SaaS Package</h5>
              <button 
                onClick={() => setIsOpen(true)}
                className="bg-zinc-955 hover:bg-zinc-850 text-white font-medium text-xs py-2 px-4 rounded-lg transition-colors"
              >
                Purchase License
              </button>
            </div>

            {/* Modal Overlay Overlay */}
            {isOpen && (
              <div className="absolute inset-0 bg-zinc-900/10 backdrop-blur-xs flex items-center justify-center p-4 transition-all duration-350">
                <div className="w-full max-w-[200px] bg-white border border-zinc-200 rounded-xl p-4 text-left">
                  <div className="flex justify-between items-center pb-2 border-b border-zinc-100 mb-3">
                    <span className="text-[9px] font-semibold text-zinc-500">Checkout</span>
                    <button 
                      onClick={() => setIsOpen(false)}
                      className="text-[9px] text-zinc-400 hover:text-zinc-700"
                    >
                      Close
                    </button>
                  </div>
                  <div className="text-zinc-850 font-bold text-xs">$29.00</div>
                  <div className="h-6 mt-3 bg-zinc-950 text-white rounded text-[9px] flex items-center justify-center font-sans font-semibold">
                    Pay with Solifyn
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Hosted Checkout Links
// -------------------------------------------------------------
function HostedLinksFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Mobile Phone mockup */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-[220px] bg-white border border-zinc-200/80 rounded-[32px] p-4 aspect-[9/16] flex flex-col justify-between">
            <div className="w-12 h-4 bg-zinc-100 border border-zinc-200/50 rounded-full mx-auto mb-4 flex items-center justify-center select-none">
              <div className="w-1 h-1 rounded-full bg-zinc-300" />
            </div>

            <div className="flex-1 flex flex-col justify-between text-left mt-2">
              <div>
                <span className="text-[10px] text-zinc-400 font-semibold block">Checkout link</span>
                <span className="text-[11px] text-zinc-800 truncate block mt-0.5 font-mono">checkout.solifyn.com/pay</span>
                
                <div className="border-t border-zinc-100 pt-3 mt-4">
                  <span className="text-[10px] text-zinc-400">Total charge</span>
                  <div className="text-lg font-bold text-zinc-950 mt-0.5">$29.00 <span className="text-xs font-normal text-zinc-400">USD</span></div>
                </div>
              </div>

              <div className="space-y-2 mt-auto">
                <div className="h-7 border border-zinc-200 rounded flex items-center justify-center text-[10px] text-zinc-650 bg-zinc-50 font-semibold">
                  Credit Card
                </div>
                <button className="w-full h-8 bg-zinc-950 text-white rounded text-[10px] font-semibold flex items-center justify-center">
                   Pay
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Instant checkouts</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Hosted Checkout Links
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Generate simple, clean payment links hosted under solifyn.com or your custom domain. Optimized for mobile, desktop, and tablets.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Smartphone className="w-4 h-4 text-zinc-950" />
            <span>Responsive interfaces optimized for mobile device authorization.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Checkout Fields & Data
// -------------------------------------------------------------
function CheckoutFieldsFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Flexible metadata</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Checkout Fields & Data
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Add custom metadata fields (e.g. input fields for Discord ID, GitHub username, tax IDs) to collect necessary client info.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Map metadata to webhook responses for custom activations</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Validate field formats before processing transactions</span>
          </div>
        </div>
      </div>

      {/* Right side: Input Form Widget */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs font-mono text-zinc-500">
          <div className="pb-3 border-b border-zinc-100 mb-5 text-left select-none">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans">Form Configuration</span>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-sans font-semibold text-zinc-400 block">Discord Tag (Required)</label>
              <div className="h-8 border border-zinc-200 rounded px-2.5 flex items-center text-zinc-800 bg-zinc-50/50">
                username#1337
              </div>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-sans font-semibold text-zinc-400 block">GitHub Username</label>
              <div className="h-8 border border-zinc-200 rounded px-2.5 flex items-center text-zinc-800 bg-zinc-50/50">
                @developer
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Global Tax & Distributor MoR
// -------------------------------------------------------------
function GlobalTaxFeature() {
  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Tax Calculation Box */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-left text-xs font-mono text-zinc-500">
            <div className="pb-3 border-b border-zinc-100 mb-4 select-none">
              <span className="text-[10px] text-zinc-400 font-semibold font-sans">Tax calculation</span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-center pb-2.5 border-b border-zinc-50">
                <span className="font-sans">Subtotal</span>
                <span className="text-zinc-950 font-bold">$99.00</span>
              </div>
              <div className="flex justify-between items-center pb-2.5 border-b border-zinc-50">
                <span className="font-sans">VAT (20% EU)</span>
                <span className="text-zinc-950 font-bold">+$19.80</span>
              </div>
              <div className="flex justify-between items-center pt-1 text-sm text-zinc-950 font-bold">
                <span className="font-sans">Total</span>
                <span>$118.80</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Global remittance</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Tax & Distributor MoR
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Our hosted/modal checkouts calculate taxes automatically based on client IP/ZIP and route payments through our partner MoR distributor to handle global tax filing and compliance seamlessly.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Lock className="w-4 h-4 text-zinc-950" />
            <span>Liability and merchant chargeback risk management included.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
