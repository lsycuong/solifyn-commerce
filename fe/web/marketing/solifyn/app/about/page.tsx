// app/about/page.tsx
import React from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import PageBackbone from "@/components/layout/page-backbone";
import { DiaTextReveal } from "@/components/ui/dia-text-reveal";

export const metadata = {
  title: "About Us | Solifyn",
  description: "Quiet luxury payments infrastructure for modern SaaS. Learn about our partner-backed distributor Merchant of Record model and team.",
};

function DataFlowIllustration() {
  return (
    <div className="w-full h-full flex items-center justify-center p-2 relative overflow-hidden select-none">
      <svg className="w-full h-full max-h-36 text-zinc-300" viewBox="0 0 300 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="50" cy="60" r="26" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1" />
        <text x="50" y="63" fill="#52525b" fontSize="11.5" fontWeight="700" textAnchor="middle">Your App</text>

        <path d="M76 60 H118" stroke="#818cf8" strokeWidth="1.5" />

        <circle cx="150" cy="60" r="28" fill="#ffffff" stroke="#6366f1" strokeWidth="1.5" />
        <text x="150" y="58" fill="#1e1b4b" fontSize="12.5" fontWeight="800" textAnchor="middle">Solifyn</text>
        <text x="150" y="69" fill="#6366f1" fontSize="10" fontWeight="700" textAnchor="middle">Unified API</text>

        <path d="M178 60 H220" stroke="#18181b" strokeWidth="1.5" />
        <polygon points="220,60 214,57 214,63" fill="#18181b" />

        <circle cx="250" cy="60" r="26" fill="#ffffff" stroke="#e4e4e7" strokeWidth="1" />
        <text x="250" y="63" fill="#52525b" fontSize="11.5" fontWeight="700" textAnchor="middle">Customers</text>
      </svg>
    </div>
  );
}

export default function AboutPage() {
  return (
    <PageBackbone>
      <Header />

      {/* Hero Section */}
      <section className="relative w-full py-20 md:py-32 border-b border-zinc-200/60 overflow-hidden">
        <div className="absolute inset-0 bg-radial-at-t from-zinc-50 via-white to-white pointer-events-none opacity-60" />
        <div className="max-w-4xl mx-auto px-6 relative z-10 text-center flex flex-col items-center justify-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-zinc-955 leading-[1.1] text-center mt-2">
            <DiaTextReveal
              text="Simplifying global monetization for modern builders."
              colors={["#a97cf8", "#f38cb8", "#fdcc92"]}
            />
          </h1>
          <p className="text-zinc-500 text-base md:text-lg font-normal mt-6 max-w-2xl mx-auto leading-relaxed text-center">
            We believe that billing should be invisible. Solifyn provides customized checkout tools, while our integrated partner MoR handles tax compliance, global localized payment methods, and distributor seller-liability so you can focus on writing code and scaling products.
          </p>
        </div>
      </section>

      {/* Distributor Explanation & Pillars */}
      <section className="w-full py-20 max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 border-b border-zinc-200/60 items-center">
        <div className="lg:col-span-5">
          <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 tracking-tight leading-snug">
            Your partner-backed merchant gateway distributor.
          </h2>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Solifyn is a platform that distributes and integrates advanced payment gateways. By partnering with leading global payment networks, we deliver full Merchant of Record (MoR) coverage via our partner gateways, including local sales tax filings (VAT/GST) and seller liability protection, under a unified, developer-first platform.
          </p>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            You get all the capability, speed, and benefits of a direct Merchant of Record gateway, backed by the regulatory stability of established global processing networks.
          </p>
          <div className="mt-8 relative w-full border border-zinc-200/60 rounded-2xl p-4 overflow-hidden h-48 flex items-center justify-center">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px] pointer-events-none" />
            <DataFlowIllustration />
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col justify-center gap-6">
          <div className="p-6 rounded-2xl border border-zinc-200/60 hover:border-zinc-300 transition-colors duration-300">
            <h3 className="text-base font-semibold text-zinc-955">Zero Sales Tax Liability</h3>
            <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
              Our partner MoR distributor assumes the responsibility of calculating, collecting, filing, and remitting sales taxes (VAT, GST, state taxes) across 200+ countries. Your accounting team sees one consolidated invoice.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-200/60 hover:border-zinc-300 transition-colors duration-300">
            <h3 className="text-base font-semibold text-zinc-955">Developer-First Architecture</h3>
            <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
              Integrate with a single elegant API or checkout SDK. Built with modern patterns, extensive typescript coverage, and local sandbox verification environments.
            </p>
          </div>

          <div className="p-6 rounded-2xl border border-zinc-200/60 hover:border-zinc-300 transition-colors duration-300">
            <h3 className="text-base font-semibold text-zinc-955">Transparent Commercials</h3>
            <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
              No hidden fees, setup costs, or termination penalties. Get started on our Starter tier immediately and scale up as you grow.
            </p>
          </div>
        </div>
      </section>

      {/* Culture & Values Section */}
      <section className="w-full py-20 bg-zinc-50/10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold text-zinc-955 mt-3 tracking-tight">The principles guiding our work.</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl border border-zinc-200/60">
              <span className="text-xl font-bold font-mono text-zinc-300">01</span>
              <h3 className="text-base font-semibold text-zinc-955 mt-4">Radical DX Simplicity</h3>
              <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
                If it takes more than 5 minutes to integrate or requires a compliance call to go live, it is too complex. We optimize for speed.
              </p>
            </div>
            <div className="p-8 rounded-2xl border border-zinc-200/60">
              <span className="text-xl font-bold font-mono text-zinc-300">02</span>
              <h3 className="text-base font-semibold text-zinc-955 mt-4">Monochrome Quality</h3>
              <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
                We believe in visual and code excellence. Our design is quiet, minimalist, and luxury-grade, reflecting the premium tier of our users.
              </p>
            </div>
            <div className="p-8 rounded-2xl border border-zinc-200/60">
              <span className="text-xl font-bold font-mono text-zinc-300">03</span>
              <h3 className="text-base font-semibold text-zinc-955 mt-4">Unwavering Compliance</h3>
              <p className="text-sm text-zinc-500 mt-2 leading-relaxed">
                We monitor ever-changing international taxation codes so you don't have to. You are globally legally protected.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </PageBackbone>
  );
}
