"use client";

import React, { useState } from "react";
import { Check, Upload, Mail, Download, Layers, ShieldCheck, RefreshCw, Folder } from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. Upload or Link Your Files */}
      <UploadFilesFeature />

      {/* 2. Automatic Delivery */}
      <AutomaticDeliveryFeature />

      {/* 3. Customer Portal Access */}
      <CustomerPortalFeature />

      {/* 4. Flexible for Any Use Case */}
      <FlexibleUseCasesFeature />

      {/* 5. Update Friendly */}
      <UpdateFriendlyFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: Upload or Link Your Files
// -------------------------------------------------------------
function UploadFilesFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Asset storage</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Upload or Link Your Files
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Attach up to 10 files per product (PDF, ZIP, images, videos) or add secure external links to host assets anywhere you prefer.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Support file hosting up to 5GB per file</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Link external cloud drives, access keys, or custom databases</span>
          </div>
        </div>
      </div>

      {/* Right side: File uploader mockup */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left">
          <span className="text-[10px] text-zinc-400 font-semibold block mb-4 uppercase tracking-wider">Upload Digital Asset</span>
          <div className="border border-dashed border-zinc-250 hover:border-zinc-350 rounded-xl p-6 text-center bg-zinc-50/20 transition-colors cursor-pointer">
            <Upload className="w-7 h-7 text-zinc-400 mx-auto mb-2.5" />
            <span className="text-xs text-zinc-700 font-semibold block">Drag file here or click to browse</span>
            <span className="text-[10px] text-zinc-400 block mt-1 font-mono">ZIP, PDF, MP4 (Max 5GB)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Automatic Delivery
// -------------------------------------------------------------
function AutomaticDeliveryFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Email receipt mockup */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-600 text-left">
            <div className="border-b border-zinc-100 pb-3 mb-4 flex justify-between items-center">
              <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Fulfillment Receipt</span>
              <span className="text-[9px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded font-semibold">Active</span>
            </div>
            <p className="text-zinc-650 text-xs">Your purchase download link is active:</p>
            <div className="mt-4 border border-indigo-200 bg-indigo-50/15 rounded-xl p-3.5 text-center cursor-pointer hover:bg-indigo-50/25 transition-all">
              <span className="text-xs font-semibold text-indigo-750 font-mono underline">download_file.zip</span>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Frictionless delivery</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Automatic Delivery
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Customers receive secure email download links immediately after payment, ensuring a frictionless buying experience without any manual fulfillment steps.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Mail className="w-4 h-4 text-zinc-955" />
            <span>Dispatched via transactional mail APIs immediately on purchase events.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Customer Portal Access
// -------------------------------------------------------------
function CustomerPortalFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Customer center</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Customer Portal Access
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Every customer gets access to a secure, self-serve customer portal to view past purchase history, manage billing details, and re-download their files at any time.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Hosted interface requiring no login details or password configurations</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Limits maximum concurrent IP downloads to prevent link sharing leaks</span>
          </div>
        </div>
      </div>

      {/* Right side: Downloads widget */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left">
          <span className="text-[10px] text-zinc-400 font-semibold block mb-4 uppercase tracking-wider">Portal Downloads</span>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center border-b border-zinc-100 pb-3">
              <span className="font-semibold text-zinc-850">SaaS_Blueprint.pdf</span>
              <span className="text-indigo-655 font-semibold cursor-pointer underline flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> Download
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-semibold text-zinc-850">Dev_Bundle.zip</span>
              <span className="text-indigo-655 font-semibold cursor-pointer underline flex items-center gap-1">
                <Download className="w-3.5 h-3.5" /> Download
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: Flexible for Any Use Case
// -------------------------------------------------------------
function FlexibleUseCasesFeature() {
  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Grid of asset formats */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="grid grid-cols-2 gap-3.5 w-full max-w-[280px]">
            <div className="border border-zinc-200/70 rounded-2xl p-4 text-left bg-white">
              <div className="w-8 h-8 rounded bg-indigo-50 flex items-center justify-center mb-3 font-mono text-[10px] font-bold text-indigo-600">PDF</div>
              <span className="text-xs font-semibold text-zinc-950 block leading-tight">eBook Guide</span>
            </div>
            <div className="border border-zinc-200/70 rounded-2xl p-4 text-left bg-white">
              <div className="w-8 h-8 rounded bg-emerald-50 flex items-center justify-center mb-3 font-mono text-[10px] font-bold text-emerald-650">ZIP</div>
              <span className="text-xs font-semibold text-zinc-955 block leading-tight">Plugin Package</span>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Versatility</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Flexible for Any Use Case
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Works seamlessly for e-books, software bundles, design templates, video courses, music tracks, or large application ZIP files.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Folder className="w-4 h-4 text-zinc-955" />
            <span>Store any extension type cleanly inside our cloud server storage.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 5: Update Friendly
// -------------------------------------------------------------
function UpdateFriendlyFeature() {
  const versions = [
    { version: "v1.2.0 (Active)", date: "June 01, 2026", size: "12.4 MB" },
    { version: "v1.1.0", date: "May 10, 2026", size: "12.1 MB" },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Release management</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Update Friendly Releases
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Change files or update redirect links at any time. Future purchases will automatically receive the latest versions, while keeping your historical order records perfectly preserved.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Version control mapping allows you to upload legacy or beta builds</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Maintain stable history records of exactly what file customers purchased</span>
          </div>
        </div>
      </div>

      {/* Right side: Version History widget */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs text-zinc-500 text-left font-mono">
          <span className="text-[10px] text-zinc-400 font-semibold font-sans block mb-4 uppercase tracking-wider">Asset Releases</span>
          <div className="space-y-3">
            {versions.map((v) => (
              <div key={v.version} className="flex justify-between items-center border-b border-zinc-100 pb-2.5 last:border-0 last:pb-0">
                <div>
                  <span className="font-bold text-zinc-950 font-sans">{v.version}</span>
                  <span className="text-[9px] text-zinc-400 font-sans block mt-0.5">{v.date}</span>
                </div>
                <span>{v.size}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
