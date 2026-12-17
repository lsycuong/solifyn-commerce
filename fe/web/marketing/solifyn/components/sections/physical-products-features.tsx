"use client";

import React, { useState } from "react";
import { Check, Settings, Compass, Shield, ShoppingCart, Globe, RefreshCw, Send, Terminal, TrendingUp, CheckCircle2 } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Branded checkout */}
      <CheckoutConvertFeature />

      {/* 2. 100+ local payment methods */}
      <LocalPaymentsFeature />

      {/* 3. Merchant of Record */}
      <MerchantOfRecordFeature />

      {/* 4. Fulfillment Sync & Webhooks */}
      <FulfillmentSyncFeature />

      {/* 5. Price in any currency */}
      <CurrencyConversionFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Branded checkout
// -------------------------------------------------------------
function CheckoutConvertFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Branded checkouts</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Checkout Pages That Convert
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Fully customizable checkout. Match your brand colors, add your logo, customize fields. Higher conversions, lower abandonment.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Interactive popup checkout modal overlays seamlessly in-app</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Custom metadata fields to capture additional purchaser inputs</span>
          </div>
        </div>
      </div>

      {/* Right side: Mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm border border-zinc-200/70 rounded-2xl bg-white p-6 text-left">
          <div className="flex justify-between items-center mb-4">
            <div className="h-3.5 w-16 bg-zinc-150 rounded" />
            <span className="text-[10px] font-semibold text-zinc-400">Secure</span>
          </div>
          <div className="h-7 w-24 bg-zinc-950 rounded-lg mb-5" />
          <div className="space-y-3 mb-5 font-mono">
            <div className="h-8 border border-zinc-200/70 rounded-lg bg-zinc-50/20" />
            <div className="h-8 border border-zinc-200/70 rounded-lg bg-zinc-50/20" />
          </div>
          <button className="w-full h-10 bg-zinc-950 hover:bg-zinc-850 transition-colors rounded-xl flex items-center justify-center text-xs font-semibold text-white">
            Pay with Solifyn
          </button>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: 100+ local payment methods
// -------------------------------------------------------------
function LocalPaymentsFeature() {
  const methods = [" Pay", "Visa", "Mastercard", "iDEAL", "SEPA Debit", "Bancontact"];

  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Grid of gateways */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600">
            <span className="text-[10px] text-zinc-400 font-semibold block mb-4 uppercase tracking-wider">Payment Gateways</span>
            <div className="grid grid-cols-3 gap-3">
              {methods.map((method) => (
                <div key={method} className="h-10 border border-zinc-200/80 rounded-xl flex items-center justify-center font-bold text-zinc-900 bg-zinc-50/10">
                  {method}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Global checkout</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            100+ Local Payment Methods
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            iDeal in Netherlands. SEPA across Europe. Swish in Sweden. Twint in Switzerland. Let customers pay how they want.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Globe className="w-4 h-4 text-zinc-955" />
            <span>Increase conversion by presenting local preferences dynamically.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Merchant of Record
// -------------------------------------------------------------
function MerchantOfRecordFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Zero operations friction</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Partner Merchant of Record
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Our integrated partner serves as the seller of record. They handle VAT, sales tax, fraud protection, and compliance, allowing you to focus on your product.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Zero local sales tax registrations needed</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Absorb payment fraud liabilities and checkout disputes</span>
          </div>
        </div>
      </div>

      {/* Right side: visual flow */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600 font-mono">
          <span className="text-[10px] text-zinc-400 font-semibold block mb-5 uppercase tracking-wider font-sans">Compliance Flow</span>

          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3 bg-zinc-50/20 text-left">
              <div className="font-bold text-zinc-950 font-sans">Customer</div>
              <div className="text-[9px] text-zinc-400 mt-0.5">Purchases items</div>
            </div>
            <div className="text-indigo-500 font-bold">→</div>
            <div className="flex-1 w-full border border-indigo-200 rounded-xl p-3 bg-indigo-50/15 text-left">
              <div className="font-bold text-indigo-950 font-sans">Partner MoR</div>
              <div className="text-[9px] text-indigo-400 mt-0.5">Files global taxes</div>
            </div>
            <div className="text-indigo-500 font-bold">→</div>
            <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3 bg-zinc-50/20 text-left">
              <div className="font-bold text-zinc-955 font-sans">Tax Bureau</div>
              <div className="text-[9px] text-zinc-400 mt-0.5">Remitted cleanly</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Fulfillment Sync & Webhooks
// -------------------------------------------------------------
function FulfillmentSyncFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Webhook simulator */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 font-mono text-left">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Fulfillment Webhook</span>
            <div className="space-y-2.5">
              <div className="h-8 border border-zinc-200 rounded-lg px-3 flex items-center text-zinc-800 bg-zinc-50/20">
                <span className="text-indigo-650 font-bold mr-2">event</span> "order.fulfillment.sync"
              </div>
              <div className="h-8 border border-zinc-200 rounded-lg px-3 flex items-center text-zinc-800 bg-zinc-50/20">
                <span className="text-indigo-650 font-bold mr-2">status</span> 200 OK
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Logistics automation</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Fulfillment Sync & Webhooks
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Connect your digital warehouse or custom fulfillment channels. Orders sync automatically and dispatch via webhooks on successful payment.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Terminal className="w-4 h-4 text-zinc-955" />
            <span>Natively coordinate with custom warehouses, shipping APIs, or digital inventories.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 5: Price in any currency
// -------------------------------------------------------------
function CurrencyConversionFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Local pricing</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Price in Any Currency
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Display prices in your customer's local currency. Reduce friction. Increase international sales.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Multi-currency pricing tables support 135+ currencies</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Auto-detect client location to show local pricing seamlessly</span>
          </div>
        </div>
      </div>

      {/* Right side: Mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 font-mono text-left">
          <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Multi-Currency Display</span>
          <div className="space-y-2">
            <div className="flex justify-between border-b border-zinc-100 pb-2">
              <span className="font-sans text-zinc-650">United States</span>
              <span className="font-semibold text-zinc-900">$49.00 USD</span>
            </div>
            <div className="flex justify-between border-b border-zinc-100 pb-2">
              <span className="font-sans text-zinc-650">Europe</span>
              <span className="font-semibold text-indigo-650">€45.00 EUR</span>
            </div>
            <div className="flex justify-between">
              <span className="font-sans text-zinc-650">Japan</span>
              <span className="font-semibold text-indigo-650">¥7,400 JPY</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
