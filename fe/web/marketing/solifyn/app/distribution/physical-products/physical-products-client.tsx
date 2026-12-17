"use client";

import React, { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { ChevronDown, TrendingUp, Check, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { FeaturesSection } from "@/components/sections/physical-products-features";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";

function LocalMrrLineChart() {
  return (
    <div className="w-full max-w-[280px] bg-white border border-zinc-200/50 rounded-2xl p-5 text-left relative font-mono text-xs text-zinc-500">
      <div className="flex justify-between items-start mb-3">
        <div>
          <span className="text-[10px] text-zinc-400 font-sans font-medium block">Recurring Vol</span>
          <span className="text-base font-bold text-zinc-950 tracking-tight mt-0.5 block">$42,850.00</span>
        </div>
        <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">+12.4%</span>
      </div>
      <div className="h-14 w-full relative">
        <svg className="w-full h-full" viewBox="0 0 200 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <line x1="0" y1="15" x2="200" y2="15" stroke="#f4f4f5" strokeWidth="1" />
          <line x1="0" y1="35" x2="200" y2="35" stroke="#f4f4f5" strokeWidth="1" />
          <path d="M0 45 C30 40, 60 48, 90 25 C120 2, 150 20, 200 5" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" />
          <circle cx="90" cy="25" r="4" fill="#4f46e5" stroke="#ffffff" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}

function LocalCheckoutSuccess() {
  return (
    <div className="w-full max-w-[280px] bg-white border border-zinc-200/50 rounded-2xl p-5 text-left relative font-sans text-xs text-zinc-500">
      <div className="flex justify-between items-center border-b border-zinc-100 pb-3 mb-3">
        <span className="text-[10px] font-medium text-zinc-400">Gateway Health</span>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-[10px] font-semibold text-emerald-600">Active</span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative w-12 h-12 shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f4f4f5" strokeWidth="2.5" />
            <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="2.5" strokeDasharray="99.8 100" />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-[10px] font-bold text-zinc-950 font-mono">99.8%</span>
          </div>
        </div>
        <div className="space-y-0.5">
          <span className="text-[10px] text-zinc-400 font-medium block">Checkout Success</span>
          <span className="text-xs font-semibold text-zinc-800 font-mono">14ms Latency</span>
        </div>
      </div>
    </div>
  );
}

function LocalCheckoutGateways() {
  return (
    <div className="w-full max-w-[280px] bg-white border border-zinc-200/50 rounded-2xl p-5 text-left relative font-sans text-xs text-zinc-500">
      <span className="text-[10px] text-zinc-400 font-semibold block mb-3">Payment Methods</span>
      <div className="grid grid-cols-2 gap-2">
        <div className="h-8 border border-zinc-200 rounded-lg flex items-center justify-center font-semibold text-[10px] text-zinc-800 bg-zinc-50/10"> Pay</div>
        <div className="h-8 border border-zinc-200 rounded-lg flex items-center justify-center font-semibold text-[10px] text-zinc-800 bg-zinc-50/10">Cards</div>
      </div>
    </div>
  );
}

export default function PhysicalProductsPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const brandLogos = [
    { name: "Micro1" },
    { name: "Instinct" },
    { name: "SideShift" },
    { name: "Logistics Partner" },
    { name: "ShipStation Partner" },
    { name: "Printify Partner" },
    { name: "Stripe Partner" },
    { name: "Checkout Partner" },
  ];

  const testimonials = [
    {
      quote: "Solifyn has been super great in helping us automate all payouts on our referral platform for micro1. The integration was seamless and the team is always available to help with anything that pops up!",
      name: "Ali Ansari",
      role: "Founder of Micro1",
    },
    {
      quote: "It's been great working with the Solifyn team so far, we're using Solifyn for all payouts and it's been extremely smooth sailing, and their team has instant responses for help on literally anything!",
      name: "Dris Elamri",
      role: "Founder of Instinct",
    },
    {
      quote: "Solifyn gives me peace of mind - I don't have to worry about our payment stack working. Our team has gotten back so much time.",
      name: "Nick Lawton",
      role: "CEO of SideShift",
    },
  ];

  const stats = [
    { value: "100+", label: "Local Payment Methods Supported" },
    { value: "190+", label: "Countries Covered Dynamically" },
    { value: "135+", label: "Supported Checkout Currencies" },
    { value: "99.99%", label: "Target Platform SLA Uptime" },
  ];

  const revenueBoosters = [
    {
      title: "Less failed payments",
      description: "Solifyn automatically routes payments to the provider most likely to succeed, reducing failures and maximizing revenue.",
    },
    {
      title: "More accepted payments",
      description: "Accept region-specific payment methods so customers worldwide can pay the way they prefer.",
    },
    {
      title: "Buy now, pay later",
      description: "Enable customers to split purchases into installments, increasing conversion rates and average order value.",
    },
  ];

  const faqs = [
    {
      q: "How much does Solifyn cost?",
      a: "Solifyn is free to get started with transparent, transaction-based pricing. We only make money when you make money. No setup or hosting fees.",
    },
    {
      q: "Do I need to be technical to integrate Solifyn?",
      a: "Not at all. You can configure your storefront, connect local payment methods, and integrate Shopify without writing a single line of code. Robust developer SDKs and REST APIs are also available.",
    },
    {
      q: "Is Solifyn a Merchant of Record?",
      a: "No, Solifyn is not a Merchant of Record (MoR) directly. Instead, we distribute and integrate a robust partner MoR gateway. Our partner acts as the legal seller of record to handle global VAT, local sales taxes, fraud liabilities, and chargeback compliance, while Solifyn provides the customized checkout experience and e-commerce tools.",
    },
    {
      q: "Does Solifyn handle tax?",
      a: "Yes, taxes are handled automatically. Through our partner Merchant of Record integration, all calculations, collections, and tax remittances (VAT, sales taxes, and customs duties) are taken care of globally, keeping your business fully compliant.",
    },
    {
      q: "What payout methods does Solifyn support?",
      a: "We support direct-to-bank local transfers, ACH, SEPA, and wire transfers, facilitating fast, global payouts in your preferred currency.",
    },
    {
      q: "What countries does Solifyn support?",
      a: "We support merchant onboarding and customer checkouts in over 190 countries worldwide.",
    },
    {
      q: "Do you handle KYC?",
      a: "Yes, we fully handle Know-Your-Customer (KYC) and Know-Your-Business (KYB) checks, verification procedures, and cardholder security internally.",
    },
  ];

  return (
    <PageBackbone>
      <Header />

      {/* Hero Section - Center-aligned clean layout */}
      <section className="relative w-full py-20 md:py-32 border-b border-zinc-200/60 overflow-hidden">
        <div className="absolute inset-0 bg-radial-at-t from-zinc-50 via-white to-white pointer-events-none opacity-60" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-955 leading-[1.1] text-center">
            <DiaTextReveal
              text="Branded checkout. Local payments. MoR."
              colors={["#22d3ee", "#818cf8", "#f472b6", "#34d399"]}
            />
          </h1>
          <p className="text-zinc-500 text-base md:text-lg font-normal mt-6 max-w-2xl mx-auto leading-relaxed text-center">
            Customizable checkout, 100+ local payment methods, an integrated Merchant of Record, and automated fulfillment webhooks.
          </p>
          <div className="mt-8 flex justify-center">
            <a
              href="https://app.solifyn.com/signup"
              className="text-sm font-medium bg-black text-white px-6 py-3 rounded-lg hover:bg-zinc-800 transition-all"
            >
              Get Started Free
            </a>
          </div>
        </div>

        {/* Trusted Brand Grid */}
        <div className="max-w-7xl mx-auto px-6 mt-20 border-t border-zinc-100 pt-10">
          <p className="text-[10px] tracking-wider text-zinc-405 mb-8 text-center">Trusted by top builders and creators worldwide</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {brandLogos.map((logo, idx) => (
              <div key={idx} className="flex justify-center items-center h-10 border border-zinc-200/60 rounded-xl hover:bg-zinc-50/30 transition-colors">
                <span className="text-[10px] font-semibold text-zinc-500 tracking-wider font-mono">{logo.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Your E-commerce Toolkit Features Section */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Your E-commerce Toolkit</h2>
          <p className="text-zinc-500 text-sm mt-3 max-w-md mx-auto leading-relaxed">
            Everything you need to sell physical and digital goods globally without operational friction.
          </p>
        </div>

        <FeaturesSection />
      </section>

      {/* Testimonials */}
      <section className="w-full py-20 bg-zinc-50/10 border-b border-zinc-200/60">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">See why top businesses choose Solifyn</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((test, idx) => (
              <div key={idx} className="border border-zinc-200/60 p-8 rounded-2xl flex flex-col justify-between transition-all duration-300 relative group">
                <p className="text-zinc-650 text-sm leading-relaxed mb-8 font-normal">
                  “ {test.quote} ”
                </p>
                <div className="flex items-center gap-4 pt-4 border-t border-zinc-100">
                  <div className="w-9 h-9 rounded-full bg-zinc-50 border border-zinc-200 flex items-center justify-center font-semibold text-sm text-zinc-650 shrink-0">
                    {test.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold text-zinc-800 leading-none">{test.name}</span>
                    <span className="text-[11px] text-zinc-400 mt-1.5 leading-none">{test.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Stats Metrics */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="text-center mb-12">
          <span className="inline-flex items-center gap-1.5 text-[9px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-250 px-2 py-0.5 rounded">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            Global Reach
          </span>
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Global Infrastructure</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, idx) => (
            <div key={idx} className="p-4">
              <span className="text-3xl md:text-5xl font-light text-zinc-955 block tracking-tight">{stat.value}</span>
              <span className="text-sm text-zinc-400 mt-2.5 block font-normal leading-normal">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Revenue Boosters */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6 border-b border-zinc-200/60">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Increase revenue by 6-11%</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {revenueBoosters.map((item, idx) => (
            <div key={idx} className="flex flex-col items-center text-center p-6 border border-zinc-200/40 rounded-2xl">
              <div className="w-full h-36 overflow-hidden border border-zinc-200/60 rounded-xl flex items-center justify-center bg-zinc-50/20">
                {idx === 0 && <LocalMrrLineChart />}
                {idx === 1 && <LocalCheckoutSuccess />}
                {idx === 2 && <LocalCheckoutGateways />}
              </div>
              <h3 className="text-base font-semibold text-zinc-955 mt-6">{item.title}</h3>
              <p className="text-sm text-zinc-500 mt-3 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="w-full py-20 max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">Frequently Asked Questions</h2>
        </div>

        <div className="flex flex-col gap-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="border border-zinc-200/60 rounded-2xl p-6 transition-all duration-300 hover:border-zinc-300 bg-white"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between cursor-pointer focus:outline-none text-left"
                >
                  <h4 className="text-sm font-semibold text-zinc-955">{faq.q}</h4>
                  <span className={`ml-1.5 flex-shrink-0 rounded-full bg-zinc-100 p-1.5 text-zinc-900 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}>
                    <ChevronDown className="h-3.5 w-3.5" strokeWidth={3} />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.04, 0.62, 0.23, 0.98] }}
                      className="overflow-hidden"
                    >
                      <p className="mt-4 text-sm leading-relaxed text-zinc-500 font-normal border-t border-zinc-100 pt-4">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      <Footer />
    </PageBackbone>
  );
}
