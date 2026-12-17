"use client";

import React, { useState } from "react";
import { 
  Check, 
  TrendingUp, 
  Users, 
  FileText,
  TrendingDown
} from "lucide-react";

export function FeaturesSection() {
  return (
    <div className="w-full flex flex-col gap-28 py-12 md:py-20 bg-white">
      {/* 1. MRR & Growth Trends */}
      <MrrGrowthFeature />

      {/* 2. Subscriber Retention Cohorts */}
      <RetentionCohortsFeature />

      {/* 3. Payout & Accounting Ledgers */}
      <PayoutLedgersFeature />

      {/* 4. LTV & Customer Stats */}
      <CustomerStatsFeature />
    </div>
  );
}

// -------------------------------------------------------------
// Component 1: MRR & Growth Trends
// -------------------------------------------------------------
function MrrGrowthFeature() {
  const chartData = {
    "30d": [
      { label: "Day 1", value: 38000 },
      { label: "Day 10", value: 39500 },
      { label: "Day 20", value: 41200 },
      { label: "Day 30", value: 42850 }
    ],
    "12m": [
      { label: "Jan", value: 24000 },
      { label: "Apr", value: 30000 },
      { label: "Jul", value: 37000 },
      { label: "Oct", value: 42850 }
    ]
  };

  const [activeTab, setActiveTab] = useState<"30d" | "12m">("30d");
  const data = chartData[activeTab];
  const currentValue = data[data.length - 1].value;

  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Growth dynamics</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          MRR & Growth Trends
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Watch subscription growth, tracking new MRR, reactivations, upgrades, and cancellations day-by-day.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Track metrics updated continuously with every transaction</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Deconstruct net growth into reactivations, expansions, and churn</span>
          </div>
        </div>
      </div>

      {/* Right side: Clean, interactive line chart */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6">
          {/* Header & Tabs */}
          <div className="flex justify-between items-center pb-4 border-b border-zinc-100 mb-5">
            <div className="text-left">
              <span className="text-[10px] text-zinc-400 font-mono">Monthly Recurring Revenue</span>
              <div className="text-xl font-bold text-zinc-950 mt-0.5 font-mono">
                ${currentValue.toLocaleString()}.00
              </div>
            </div>
            <div className="flex bg-zinc-100/80 p-0.5 rounded-lg border border-zinc-200/50">
              <button
                onClick={() => setActiveTab("30d")}
                className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all ${
                  activeTab === "30d" ? "bg-white text-zinc-955" : "text-zinc-400"
                }`}
              >
                30d
              </button>
              <button
                onClick={() => setActiveTab("12m")}
                className={`px-2.5 py-1 text-[10px] font-semibold rounded-md transition-all ${
                  activeTab === "12m" ? "bg-white text-zinc-955" : "text-zinc-400"
                }`}
              >
                12m
              </button>
            </div>
          </div>

          {/* Line Chart */}
          <div className="h-32 w-full flex flex-col justify-end">
            <svg className="w-full h-24" viewBox="0 0 300 100" fill="none">
              <path 
                d={activeTab === "30d" ? "M 10,80 C 80,75 160,50 290,20" : "M 10,90 C 80,70 160,40 290,20"} 
                stroke="#18181b" 
                strokeWidth="2.5" 
                strokeLinecap="round"
              />
              <path 
                d={activeTab === "30d" ? "M 10,80 C 80,75 160,50 290,20 V 100 H 10 Z" : "M 10,90 C 80,70 160,40 290,20 V 100 H 10 Z"} 
                fill="rgba(244, 244, 245, 0.4)"
              />
              <circle cx="290" cy="20" r="4.5" fill="#18181b" stroke="#ffffff" strokeWidth="2" />
            </svg>
            <div className="flex justify-between text-[9px] text-zinc-400 font-mono mt-3 pt-2 border-t border-zinc-100">
              <span>{data[0].label}</span>
              <span>{data[1].label}</span>
              <span>{data[2].label}</span>
              <span>{data[3].label}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 2: Subscriber Retention Cohorts
// -------------------------------------------------------------
function RetentionCohortsFeature() {
  const cohorts = [
    { name: "Jan 2026", size: "1,240 users", m1: "100%", m2: "92%", m3: "87%", m4: "84%" },
    { name: "Feb 2026", size: "1,180 users", m1: "100%", m2: "90%", m3: "85%", m4: "-" },
    { name: "Mar 2026", size: "1,420 users", m1: "100%", m2: "93%", m3: "-", m4: "-" }
  ];

  return (
    <div className="border-y border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Minimalist Cohort Table */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-lg bg-white border border-zinc-200/70 rounded-2xl p-6 overflow-x-auto text-xs font-mono text-zinc-500">
            <div className="pb-3 border-b border-zinc-100 mb-4 text-left select-none">
              <span className="text-[10px] text-zinc-400 font-semibold">User cohort retention rate</span>
            </div>

            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="text-[10px] text-zinc-400 border-b border-zinc-100">
                  <th className="pb-2 font-semibold">Cohort</th>
                  <th className="pb-2 font-semibold">Size</th>
                  <th className="pb-2 font-semibold">Month 1</th>
                  <th className="pb-2 font-semibold">Month 2</th>
                  <th className="pb-2 font-semibold">Month 3</th>
                  <th className="pb-2 font-semibold">Month 4</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-50 text-[11px] text-zinc-650">
                {cohorts.map((cohort, idx) => (
                  <tr key={idx}>
                    <td className="py-2.5 font-sans font-semibold text-zinc-900">{cohort.name}</td>
                    <td className="py-2.5">{cohort.size}</td>
                    <td className="py-2.5 text-zinc-950 font-semibold">{cohort.m1}</td>
                    <td className="py-2.5 text-zinc-950 font-semibold">{cohort.m2}</td>
                    <td className="py-2.5 text-zinc-900">{cohort.m3}</td>
                    <td className="py-2.5 text-zinc-500">{cohort.m4}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">Retention metrics</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            Subscriber Cohorts
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Analyze subscription churn rates with cohort matrices. Track customer lifespans month-over-month to optimize pricing tiers and product engagement strategies.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <Users className="w-4 h-4 text-zinc-950" />
            <span>Identify retention drop-off points with structured billing cycles.</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 3: Payout & Accounting Ledgers
// -------------------------------------------------------------
function PayoutLedgersFeature() {
  return (
    <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
      {/* Left side: Content */}
      <div className="lg:col-span-5 text-left flex flex-col items-start">
        <span className="text-xs font-semibold text-zinc-400 mb-2.5">Unified accounting</span>
        <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
          Payout & Accounting Ledgers
        </h3>
        <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
          Clear transaction logs detailing gross revenue, partner-remitted sales taxes, Solifyn transaction fees, and final payouts. Reconcile in seconds.
        </p>

        <div className="mt-6 space-y-3 text-xs text-zinc-500 w-full">
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Generate transaction ledgers formatted for fast exports</span>
          </div>
          <div className="flex items-start gap-2.5">
            <Check className="w-4 h-4 text-zinc-800 shrink-0 mt-0.5" strokeWidth={2.5} />
            <span>Instantly view payment processor processing rates</span>
          </div>
        </div>
      </div>

      {/* Right side: Clean Ledger Log */}
      <div className="lg:col-span-7 w-full flex justify-center">
        <div className="w-full max-w-md bg-white border border-zinc-200/70 rounded-2xl p-6 text-xs font-mono text-zinc-500">
          <div className="pb-3 border-b border-zinc-100 mb-4 text-left select-none">
            <span className="text-[10px] text-zinc-400 font-semibold">Settlement Ledger Log</span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
              <span className="text-zinc-900 font-sans font-medium">Gross volume</span>
              <span className="text-zinc-950">+$14,205.50</span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
              <span className="text-zinc-500 font-sans">MoR sales tax remittance</span>
              <span className="text-zinc-500">-$1,102.30</span>
            </div>
            <div className="flex justify-between items-center pb-2.5 border-b border-zinc-100">
              <span className="text-zinc-500 font-sans">Solifyn processing fee (2%)</span>
              <span className="text-zinc-500">-$284.10</span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span className="text-zinc-950 font-sans font-bold text-sm">Net settlement payout</span>
              <span className="text-zinc-950 text-sm font-bold">+$12,819.10</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Component 4: LTV & Customer Stats
// -------------------------------------------------------------
function CustomerStatsFeature() {
  return (
    <div className="border-t border-zinc-100 py-16 w-full bg-zinc-50/20">
      <div className="max-w-6xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left side: Clean Customer Profile Widget */}
        <div className="lg:col-span-7 order-2 lg:order-1 flex justify-center">
          <div className="w-full max-w-sm bg-white border border-zinc-200/70 rounded-2xl p-6 text-left">
            <div className="flex items-center gap-3.5 pb-4 border-b border-zinc-100 mb-4">
              <div className="w-9 h-9 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center font-semibold text-xs text-zinc-700">
                JD
              </div>
              <div className="text-left">
                <h5 className="text-sm font-semibold text-zinc-900">John Doe</h5>
                <span className="text-xs text-zinc-400 block">San Francisco, USA</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono text-zinc-500">
              <div>
                <span className="text-[10px] text-zinc-400 font-sans font-medium block">Spent LTV</span>
                <span className="text-zinc-950 font-bold block mt-0.5">$1,250.00</span>
              </div>
              <div>
                <span className="text-[10px] text-zinc-400 font-sans font-medium block">Refund ratio</span>
                <span className="text-zinc-950 font-bold block mt-0.5">0.0%</span>
              </div>
              <div className="col-span-2 pt-2 border-t border-zinc-50">
                <span className="text-[10px] text-zinc-400 font-sans font-medium block">Subscription status</span>
                <span className="text-emerald-700 font-sans font-medium inline-block bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded text-[10px] mt-1">
                  Pro Plan (Active)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right side: Content */}
        <div className="lg:col-span-5 order-1 lg:order-2 text-left flex flex-col items-start">
          <span className="text-xs font-semibold text-zinc-400 mb-2.5">User value analysis</span>
          <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-zinc-955">
            LTV & Customer Stats
          </h3>
          <p className="text-zinc-500 text-sm mt-4 leading-relaxed font-normal">
            Understand user values. Monitor average order value (AOV), user lifetime value (LTV), and refund ratios dynamically.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
            <FileText className="w-4 h-4 text-zinc-950" />
            <span>Map customer segments to trace growth trends accurately.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
