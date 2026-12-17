"use client";

import React, { useState } from "react";
import { Check, Key, ShieldCheck, Mail, Terminal, AlertCircle } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Automated Generation */}
      <AutomatedGenerationFeature />

      {/* 2. Activation & Device Limits */}
      <ActivationLimitsFeature />

      {/* 3. Fast Validation API */}
      <FastValidationFeature />

      {/* 4. Billing Synchronization */}
      <BillingSyncFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Automated Generation
// -------------------------------------------------------------
function AutomatedGenerationFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Instant delivery</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Automated Generation
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Unique license keys are created immediately upon a successful one-time purchase or subscription sign-up, eliminating delivery delays.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Generate cryptographically secure licenses immediately</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Automatically dispatch license emails with download links</span>
          </div>
        </div>
      </div>

      {/* Right side: Dispatched license key box */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left">
          <div className="w-9 h-9 rounded-full border border-zinc-200 flex items-center justify-center mb-4 bg-indigo-50 text-indigo-650">
            <Key className="w-4 h-4" />
          </div>
          <span className="text-xs font-bold text-zinc-950 block">License Dispatched</span>
          <p className="text-[10px] text-zinc-500 mt-0.5">Delivered instantly on success</p>
          <div className="mt-4 p-3 border border-dashed border-indigo-200 bg-indigo-50/10 rounded-lg text-xs font-mono text-indigo-750 text-center font-bold">
            SLFY-8A19-FF82-0192
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Activation & Device Limits
// -------------------------------------------------------------
function ActivationLimitsFeature() {
  const [activations, setActivations] = useState(2);

  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Interactive activations widget */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left font-mono">
            <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Device Seats Management</span>

            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-sans">
                <span className="font-semibold text-zinc-950">Active Registrations</span>
                <span className="text-indigo-650 font-bold font-mono">{activations} / 3 Seats</span>
              </div>
              <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden">
                <div
                  className="bg-indigo-650 h-full rounded-full transition-all duration-500"
                  style={{ width: `${(activations / 3) * 100}%` }}
                />
              </div>
              <div className="text-[10px] text-zinc-400 font-sans mt-2">
                MacBook Pro, Windows Workstation
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => activations < 3 && setActivations(activations + 1)}
                  disabled={activations >= 3}
                  className="text-[9px] font-semibold border border-zinc-200 text-zinc-650 bg-white hover:bg-zinc-50 px-2.5 py-1.5 rounded transition-all disabled:opacity-40"
                >
                  Activate Device
                </button>
                <button
                  onClick={() => activations > 0 && setActivations(activations - 1)}
                  disabled={activations <= 0}
                  className="text-[9px] font-semibold border border-zinc-200 text-zinc-650 bg-white hover:bg-zinc-50 px-2.5 py-1.5 rounded transition-all disabled:opacity-40"
                >
                  Reset Seats
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Seats management</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Activation & Device Limits
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Limit how many devices can activate a single license key. Support self-serve device management, allowing users to deactivate machines to free up license seats.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Key className="w-4 h-4 text-zinc-955" />
            <span>Fully customize maximum allocations per customer segment.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Fast Validation API
// -------------------------------------------------------------
function FastValidationFeature() {
  const [copied, setCopied] = useState(false);
  const codeSnippet = `curl -X POST https://api.solifyn.com/v1/verify \\
  -H "Authorization: Bearer sk_live_..." \\
  -d key="SLFY-8A19-FF82"`;

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Edge cached</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Fast Validation API
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Verify license keys from your app code in milliseconds. Make a simple POST request to our edge-cached validation servers to check status and activation counts.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Response times under 20ms using global edge gateways</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Returns status, device identifiers, and key metadata JSON</span>
          </div>
        </div>
      </div>

      {/* Right side: Code snippet mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/80 rounded-2xl p-5 text-left font-mono text-xs text-zinc-500 relative">
          <div className="pb-3 border-b border-zinc-100 mb-4 select-none text-[10px] text-zinc-500 flex justify-between items-center">
            <span>Terminal API Call</span>
            <button
              onClick={() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
              className="text-[10px] text-zinc-500 hover:text-zinc-700 bg-zinc-50 border border-zinc-200 px-2 py-0.5 rounded"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <div className="space-y-1">
            <div>
              <span className="text-indigo-650 font-bold">$</span> curl -X POST https://api.solifyn.com/v1/verify
            </div>
            <div className="pl-4 text-zinc-400">
              -H "Authorization: Bearer sk_..."
            </div>
            <div className="pl-4 text-zinc-400">
              -d key="SLFY-8A19-FF82"
            </div>
            <div className="mt-4 text-emerald-600 font-bold bg-emerald-50/40 p-2.5 border border-emerald-100 rounded-xl">
              {`{ "status": "valid", "activations": 2 }`}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Billing Synchronization
// -------------------------------------------------------------
function BillingSyncFeature() {
  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Flow diagram */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600 font-mono">
            <span className="text-[10px] text-zinc-400 font-semibold block mb-5 uppercase tracking-wider font-sans">Revocation Flow</span>

            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex-1 w-full border border-red-200 rounded-xl p-3 bg-rose-50/15 text-left">
                <div className="font-bold text-rose-800 font-sans">Charge Failed</div>
                <div className="text-[9px] text-rose-600 mt-0.5">Payment failed</div>
              </div>
              <div className="text-zinc-400 font-bold">→</div>
              <div className="flex-1 w-full border border-zinc-150 rounded-xl p-3 bg-zinc-50/20 text-left">
                <div className="font-bold text-zinc-950 font-sans">API Dispatch</div>
                <div className="text-[9px] text-zinc-400 mt-0.5">Sync webhook</div>
              </div>
              <div className="text-zinc-400 font-bold">→</div>
              <div className="flex-1 w-full border border-zinc-950 rounded-xl p-3 bg-zinc-950 text-left">
                <div className="font-bold text-white font-sans">Key Revoked</div>
                <div className="text-[9px] text-zinc-400 mt-0.5">Disabled instantly</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Security safety</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Billing Synchronization
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Licenses are dynamically linked to payment profiles. If a recurring subscription fails, the key is suspended automatically.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <AlertCircle className="w-4 h-4 text-zinc-955" />
            <span>Protects your software IP from unpaid subscription extensions.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
