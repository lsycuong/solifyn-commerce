"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Mail,
  MessageSquare,
  ShieldCheck,
  Globe,
  ChevronRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Lock,
  Copy,
  Check
} from "lucide-react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { BorderBeam } from "@/components/ui/border-beam";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";

export default function ContactClientPage() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText("support@solifyn.com");
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <PageBackbone>
      <Header />

      {/* Hero section */}
      <section className="relative w-full py-16 sm:py-24 border-b border-zinc-200/60 overflow-hidden">
        {/* Subtle radial background glow */}
        <div className="absolute inset-0 bg-radial-at-t from-zinc-50/50 via-white to-white pointer-events-none opacity-80" />

        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center justify-center">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-zinc-955 mt-4 leading-[1.1] text-center">
            <DiaTextReveal
              text="Connect with our team."
              colors={["#22d3ee", "#818cf8", "#f472b6", "#34d399"]}
            />
          </h1>
          <p className="text-zinc-500 text-base md:text-lg font-normal mt-5 max-w-2xl mx-auto leading-relaxed text-center">
            Got questions about Solifyn distributor API, compliance, global merchant liability, or developer infrastructure? Send us an email or copy our contact information below.
          </p>
        </div>
      </section>

      {/* Form and info details section */}
      <section className="relative w-full py-16 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-zinc-200/60">

        {/* Left column: Cards, info, and tips */}
        <div className="lg:col-span-5 space-y-8 flex flex-col justify-between">
          <div className="space-y-8">
            <div>
              <h2 className="text-2xl md:text-3xl text-zinc-955 tracking-tight leading-snug">
                How can we support <br />your business?
              </h2>
              <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
                Solifyn offers premium developer support and custom agreements for enterprise SaaS platforms processing high transaction volumes.
              </p>
            </div>

            {/* Quick contact list */}
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-xl border border-zinc-150">
                <div className="p-2 rounded-lg border border-zinc-200 text-zinc-700">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-zinc-900">Average Response Time</h4>
                  <p className="text-sm text-zinc-500 mt-1">We respond to sales and urgent developer support in less than 2 hours.</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 rounded-xl border border-zinc-150">
                <div className="p-2 rounded-lg border border-zinc-200 text-zinc-700">
                  <Lock className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-zinc-900">Secure Handling</h4>
                  <p className="text-sm text-zinc-500 mt-1">Your billing inquiries, API payloads, and security details are securely handled under strict confidentiality.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Links block */}
          <div className="pt-6 border-t border-zinc-150">
            <div className="grid grid-cols-2 gap-4">
              <a
                href="https://docs.solifyn.com/"
                className="group flex items-center justify-between p-3 rounded-lg border border-zinc-200 hover:border-zinc-350 hover:bg-zinc-50/50 transition-all text-sm text-zinc-700 hover:text-zinc-950 font-medium"
              >
                <span>Platform Docs</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </a>
              <a
                href="/support/why-has-solifyn-payments-charged-me"
                className="group flex items-center justify-between p-3 rounded-lg border border-zinc-200 hover:border-zinc-350 hover:bg-zinc-50/50 transition-all text-sm text-zinc-700 hover:text-zinc-950 font-medium"
              >
                <span>Billing Help</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
              </a>
            </div>
          </div>
        </div>

        {/* Right column: Contact Card */}
        <div className="lg:col-span-7 flex items-stretch">
          <div className="w-full relative rounded-2xl border border-zinc-200 p-6 sm:p-10 overflow-hidden flex flex-col justify-between min-h-[500px] bg-white/50 backdrop-blur-sm shadow-sm">
            <div className="space-y-6">
              {/* Primary Contact Email Section */}
              <div className="space-y-3 pt-2">
                <div className="relative rounded-xl border border-zinc-200 p-5 overflow-hidden flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-lg bg-zinc-900 text-white">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-zinc-400 font-medium">Click to email or copy</p>
                      <a
                        href="mailto:support@solifyn.com"
                        className="text-base sm:text-lg font-semibold text-zinc-900 hover:text-indigo-600 transition-colors"
                      >
                        support@solifyn.com
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleCopy}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 text-sm rounded-lg hover:bg-zinc-50 active:bg-zinc-100 transition-all text-zinc-700 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-550" />
                          <span className="text-emerald-600 font-semibold">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <a
                      href="mailto:support@solifyn.com"
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium bg-zinc-950 hover:bg-zinc-800 text-white rounded-lg transition-all shadow-sm cursor-pointer"
                    >
                      <span>Send Email</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Guidance Information */}
              <div className="pt-4">
                <div className="relative rounded-xl border border-zinc-200 p-5 overflow-hidden">
                  <BorderBeam size={120} duration={8} borderWidth={1} colorFrom="#18181b" colorTo="#a1a1aa" />
                  <h4 className="text-zinc-800 flex items-center gap-2">
                    Recommended details to include
                  </h4>

                  <div className="mt-3 text-sm text-zinc-600 leading-relaxed font-normal">
                    <p>
                      To help us resolve your inquiry quickly, please include any relevant details such as your business name, annual processing volume, or a description of the issue if you are requesting technical support. We respond to all inquiries within 2 hours.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Note */}
            <div className="pt-6 border-t border-zinc-100 flex items-center gap-2 text-xs text-zinc-500">
              <ShieldCheck className="w-4 h-4 text-zinc-400" />
              <span>We adhere to strict confidentiality and GDPR compliance rules.</span>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </PageBackbone>
  );
}
