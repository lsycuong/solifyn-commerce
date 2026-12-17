"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Receipt, CreditCard, Store } from "lucide-react";

interface TabItem {
  id: string;
  label: string;
  icon: (sizeClass?: string, svgSizeClass?: string) => React.ReactNode;
  description: string;
  image: string;
  href: string;
}

const tabs: TabItem[] = [
  {
    id: "billing",
    label: "Billing Engine",
    icon: (sizeClass = "size-4", svgSizeClass = "size-2.5") => (
      <span className={`flex ${sizeClass} items-center justify-center rounded border border-black/5 text-green-900 bg-green-400 drop-shadow-md transition-transform`}>
        <Receipt className={svgSizeClass} strokeWidth={2.5} />
      </span>
    ),
    description: "Credit-based billing, usage metering, subscriptions with addons, and one-time payments, all built in.",
    image: "/images/billing.png",
    href: "/billing",
  },
  {
    id: "payments",
    label: "Global Payments",
    icon: (sizeClass = "size-4", svgSizeClass = "size-2.5") => (
      <span className={`flex ${sizeClass} items-center justify-center rounded border border-black/5 text-orange-900 bg-orange-400 drop-shadow-md transition-transform`}>
        <CreditCard className={svgSizeClass} strokeWidth={2.5} />
      </span>
    ),
    description: "Collect payments from over 200+ countries with over 80+ currencies and 30+ payment methods.",
    image: "/images/payments.png",
    href: "/payments/merchant-of-record",
  },
  {
    id: "affiliates",
    label: "Marketplace",
    icon: (sizeClass = "size-4", svgSizeClass = "size-2.5") => (
      <span className={`flex ${sizeClass} items-center justify-center rounded border border-black/5 text-purple-900 bg-purple-400 drop-shadow-md transition-transform`}>
        <Store className={svgSizeClass} strokeWidth={2.5} />
      </span>
    ),
    description: "Launch storefronts, sell physical & digital goods, run affiliate networks, and earn 20% rev-share by referring businesses.",
    image: "/images/marketplace.png",
    href: "/distribution/store-front",
  },
];

export default function HeroPreviewClient() {
  const [activeTab, setActiveTab] = useState<string>("billing");
  const currentTabData = tabs.find((tab) => tab.id === activeTab) || tabs[0];

  useEffect(() => {
    const timer = setInterval(() => {
      const currentIndex = tabs.findIndex((tab) => tab.id === activeTab);
      const nextIndex = (currentIndex + 1) % tabs.length;
      setActiveTab(tabs[nextIndex].id);
    }, 8000);

    return () => clearInterval(timer);
  }, [activeTab]);

  return (
    <>
      {/* Tab Select Header Bar */}
      <div className="relative w-full h-16 flex items-end bg-zinc-100">
        <div className="flex-1 h-full bg-zinc-100 border-t border-zinc-200/60" />

        <div className="relative top-0 z-0 mx-auto mt-0 flex h-16 max-w-[min(700px,calc(100vw-2rem))] -translate-y-px items-start justify-center text-neutral-100 max-md:h-auto md:text-white max-md:[&>svg]:w-4">
          <svg
            viewBox="0 0 85 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-auto shrink-0 translate-x-px translate-y-px overflow-visible"
          >
            <rect x="0" y="0" width="85" height="1" fill="currentColor" transform="translate(0, -1)" />
            <path
              d="M50 45C57.3095 56.6952 71.2084 63.9997 85 64V0H0C13.7915 0 26.6905 7.30481 34 19L50 45Z"
              fill="currentColor"
            />
          </svg>
          <div className="border-t-1 relative z-10 h-[calc(100%+1px)] min-w-0 grow border-current bg-current">
            <div className="flex size-full flex-wrap items-center justify-center gap-2.5 max-md:pt-4" role="tablist">
              {tabs.map((tab, idx) => {
                const isActive = tab.id === activeTab;
                const animationDelay = 400 + idx * 50;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`group flex items-center gap-1.5 text-sm font-medium whitespace-nowrap rounded-lg border px-3 py-2 transition-colors duration-150 animate-slide-up-fade [--offset:10px] [animation-duration:1s] [animation-fill-mode:both] motion-reduce:animate-fade-in
                      ${isActive
                        ? "border-neutral-200 bg-white text-neutral-800 md:border-neutral-200"
                        : "border-neutral-200 bg-neutral-100 text-neutral-600 md:border-transparent hover:text-neutral-800"
                      }
                    `}
                    role="tab"
                    aria-selected={isActive ? "true" : "false"}
                    aria-controls={`${tab.id}-panel`}
                    style={{ animationDelay: `${animationDelay}ms` }}
                  >
                    {tab.icon("size-5", "size-3.5")}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <svg
            viewBox="0 0 85 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-full w-auto shrink-0 -translate-x-px translate-y-px -scale-x-100 overflow-visible"
          >
            <rect x="0" y="0" width="85" height="1" fill="currentColor" transform="translate(0, -1)" />
            <path
              d="M50 45C57.3095 56.6952 71.2084 63.9997 85 64V0H0C13.7915 0 26.6905 7.30481 34 19L50 45Z"
              fill="currentColor"
            />
          </svg>
        </div>
        <div className="flex-1 h-full bg-zinc-100 border-t border-zinc-200/60" />
      </div>

      {/* Main mockup showcase area */}
      <div className="w-full bg-zinc-100 pb-16 pt-12 relative overflow-hidden">
        <div className="absolute left-[10%] top-[20%] w-[450px] h-[500px] rounded-full bg-pink-300/18 blur-[150px] pointer-events-none transform-gpu z-0 select-none" />
        <div className="absolute right-[10%] top-[25%] w-[450px] h-[500px] rounded-full bg-emerald-200/18 blur-[150px] pointer-events-none transform-gpu z-0 select-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 z-10">
          <div className="relative w-full aspect-[16/10] max-w-5xl mx-auto rounded-3xl border border-zinc-200/80 p-3 shadow-[0_25px_60px_rgba(0,0,0,0.03)] overflow-hidden">
            <div className="relative w-full h-full bg-white rounded-2xl border border-zinc-200/60 overflow-hidden">
              {tabs.map((tab) => (
                <img
                  key={tab.id}
                  src={tab.image}
                  alt={`${tab.label} Preview`}
                  className={`absolute inset-0 w-full h-full object-contain object-top select-all pointer-events-auto transition-all duration-500 ease-in-out
                    ${tab.id === activeTab
                      ? "opacity-100 translate-y-0 scale-100 pointer-events-auto z-10"
                      : "opacity-0 translate-y-4 scale-95 pointer-events-none z-0"
                    }
                  `}
                />
              ))}
            </div>
          </div>
        </div>

        {/* BOTTOM GRADIENT COVER */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end h-64 z-20 pointer-events-none select-none">
          <div className="w-full h-48 bg-gradient-to-t from-white to-transparent" />
          <div className="w-full h-16 bg-white" />
        </div>

        {/* FLOATING DARK BADGE */}
        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-4xl bg-zinc-900/95 backdrop-blur-md text-white p-4 rounded-2xl flex items-center justify-between gap-4 shadow-xl border border-zinc-800 transition-all duration-300 z-30 transform-gpu">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="p-2 bg-zinc-800 rounded-lg text-zinc-100 shrink-0">
              {currentTabData.icon("size-9", "size-6")}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="tracking-wide text-zinc-100">{currentTabData.label}</span>
              <span className="text-sm text-zinc-400 font-normal line-clamp-1 mt-0.5 leading-normal">
                {currentTabData.description}
              </span>
            </div>
          </div>
          <Link
            href={currentTabData.href}
            className="shrink-0 h-9 px-4 bg-white text-zinc-950 rounded-lg hover:bg-zinc-100 transition-colors flex items-center justify-center text-sm font-medium"
          >
            Learn more
          </Link>
        </div>
      </div>
    </>
  );
}
