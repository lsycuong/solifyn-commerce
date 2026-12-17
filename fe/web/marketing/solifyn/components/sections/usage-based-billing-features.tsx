"use client";

import React, { useState } from "react";
import { Check, Code, ShieldCheck, Database, Receipt, Shield } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Custom Metering */}
      <CustomMeteringFeature />

      {/* 2. Hybrid Subscription Models */}
      <HybridModelsFeature />

      {/* 3. Automated Invoicing */}
      <AutomatedInvoicingFeature />

      {/* 4. Compliance & Tax Handled */}
      <ComplianceTaxFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Custom Metering
// -------------------------------------------------------------
function CustomMeteringFeature() {
  const logs = [
    { id: "evt_3829", event: "tokens_used", value: 4510, client: "cus_987", time: "Just now" },
    { id: "evt_3828", event: "api_requests", value: 1, client: "cus_654", time: "1s ago" },
    { id: "evt_3827", event: "compute_seconds", value: 120, client: "cus_987", time: "3s ago" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Real-time metrics</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Custom Metering
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Track LLM tokens, compute hours, active user seats, or gigabytes of storage with ease. Simply push events to our lightweight ingestion endpoint.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>High-frequency events ingestion endpoint</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Automated aggregation (sum, max, unique count, or latest value)</span>
          </div>
        </div>
      </div>

      {/* Right side: Telemetry Stream widget */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 font-mono">
          <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Telemetry Stream</span>
          <div className="space-y-3">
            {logs.map((log) => (
              <div key={log.id} className="border border-zinc-150 rounded-xl p-3 flex justify-between items-center bg-zinc-50/20">
                <div>
                  <div className="font-semibold text-zinc-950">{log.event}</div>
                  <div className="text-[9px] text-zinc-400 font-sans mt-0.5">{log.client} • {log.id}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-indigo-650">+{log.value}</div>
                  <div className="text-[9px] text-zinc-500 font-sans mt-0.5">{log.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Hybrid Subscription Models
// -------------------------------------------------------------
function HybridModelsFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Invoice breakdown widget */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs font-mono text-zinc-500">
            <div className="pb-3 border-b border-zinc-100 mb-4 text-left select-none">
              <span className="text-[10px] text-zinc-400 font-semibold font-sans">Billing Breakdown</span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-zinc-500">
                <span className="font-sans">Base Subscription</span>
                <span>$29.00</span>
              </div>
              <div className="flex justify-between text-zinc-500">
                <span className="font-sans">API Tokens (12k consumed)</span>
                <span className="text-zinc-950">+$12.00</span>
              </div>
              <div className="border-t border-zinc-100 pt-3 flex justify-between text-sm font-bold text-zinc-955">
                <span className="font-sans">Total Charge</span>
                <span className="text-indigo-650">$41.00</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Flexible plans</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Hybrid Subscription Models
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Combine flat monthly base rates with flexible overage costs. Easily define tiers, volume pricing, and custom quotas.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Database className="w-4 h-4 text-zinc-955" />
            <span>Scale dynamically as your customer's consumption grows.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Automated Invoicing
// -------------------------------------------------------------
function AutomatedInvoicingFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Automation</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Automated Invoicing
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Accumulated usage is computed and automatically compiled into clean, brand-matching PDF invoices at the end of each billing cycle.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Generate fully localized PDF receipts for every country automatically</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Automatic invoice dispatch via email or API triggers</span>
          </div>
        </div>
      </div>

      {/* Right side: Invoice widget */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] text-zinc-400 font-semibold font-mono">Invoice #0192</span>
            <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-semibold">Paid</span>
          </div>
          <div className="border-y border-zinc-100 py-3 space-y-2 font-mono">
            <div className="flex justify-between text-zinc-700">
              <span className="font-sans">Billing Subtotal</span>
              <span className="text-zinc-900 font-bold">$120.00</span>
            </div>
            <div className="flex justify-between text-[10px] text-zinc-400">
              <span className="font-sans">Charged June 01</span>
              <span className="font-sans">Via Card (*4242)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Compliance & Tax Handled
// -------------------------------------------------------------
function ComplianceTaxFeature() {
  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Compliance map or indicator */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 font-mono">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Compliance Guarantee</span>
            <div className="space-y-2 text-left font-sans text-xs">
              <div className="flex items-center gap-2.5 p-2 rounded-lg border border-zinc-100 bg-zinc-50/50">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Liability coverage across all US states & EU zones</span>
              </div>
              <div className="flex items-center gap-2.5 p-2 rounded-lg border border-zinc-100 bg-zinc-50/50">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Automatic tax rate updates matching dynamic usage totals</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Global tax safety</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Compliance & Tax Handled
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Unlike direct gateways where variable invoicing changes tax liability state-by-state, our partner MoR model covers sales taxes globally, regardless of volume volatility.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Shield className="w-4 h-4 text-zinc-955" />
            <span>Total audit protection under distributor registration terms.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
