import { useId } from "react";
import { MagicCard } from "@/components/ui/magic-card";
import { CheckCircle2 } from "lucide-react";

export default function MonetizationStack() {
  const stacks = [
    {
      title: "Billing, Built for AI & SaaS",
      description: "From recurring subscriptions and one-off charges to metered resources and tokens. Solifyn streamlines payment collections and subscriber lifecycles with fully automated overage calculations and invoice delivery.",
      link: "/billing/subscriptions",
      themeColor: "emerald",
      bgGradient: "from-emerald-500/10 to-teal-500/10 hover:border-emerald-500/40",
      accentBorder: "group-hover:border-emerald-500/30",
      badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200/50",
      glowFrom: "#ecfdf5",
      glowTo: "#a7f3d0",
      gradientFrom: "#34d399",
      gradientTo: "#059669",
      mockup: (
        <div className="w-full bg-white text-zinc-650 p-4 rounded-xl border border-zinc-200 text-sm flex flex-col gap-2.5 shadow-inner text-left">
          <div className="flex justify-between items-center text-zinc-400 border-b border-zinc-100 pb-1.5">
            <span>Usage meter</span>
          </div>
          <div className="flex justify-between items-center mt-1.5">
            <span>Model API calls</span>
            <span className="text-zinc-800 ">84,120 / 100,000</span>
          </div>
          <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden mt-0.5">
            <div className="bg-emerald-500 h-full rounded-full" style={{ width: "84%" }} />
          </div>
          <div className="flex justify-between items-center mt-2.5 text-zinc-400">
            <span>Subscription plan</span>
            <span className="text-zinc-700 ">Pro ($49/mo)</span>
          </div>
        </div>
      ),
    },
    {
      title: "Global Payments, Without Roadblocks",
      description: "Expand international sales with zero friction. Enable localized payment methods, process dynamic currency conversions, and leverage our partner Merchant of Record to handle global compliance automatically.",
      link: "/payments/merchant-of-record",
      themeColor: "blue",
      bgGradient: "from-blue-500/10 to-indigo-500/10 hover:border-blue-500/40",
      accentBorder: "group-hover:border-blue-500/30",
      badgeColor: "bg-blue-50 text-blue-700 border-blue-200/50",
      glowFrom: "#eff6ff",
      glowTo: "#bfdbfe",
      gradientFrom: "#6366f1",
      gradientTo: "#4f46e5",
      mockup: (
        <div className="w-full bg-white p-4 rounded-xl border border-zinc-200 shadow-inner flex flex-col gap-2.5 text-sm text-left">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2">
            <span className="text-zinc-800 ">Checkout</span>
            <span className="text-zinc-400 ">$29.00 usd</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <div className="border border-zinc-200 p-2 rounded-lg flex items-center justify-center text-zinc-755 hover:bg-zinc-50 cursor-pointer">Card</div>
            <div className="border border-blue-500 bg-blue-50/30 p-2 rounded-lg flex items-center justify-center text-blue-700 cursor-pointer">iDeal</div>
            <div className="border border-zinc-200 p-2 rounded-lg flex items-center justify-center text-zinc-755 hover:bg-zinc-50 cursor-pointer">Sepa</div>
          </div>
          <div className="bg-zinc-50 border border-zinc-200/60 p-2.5 rounded-lg flex flex-col gap-1">
            <div className="flex justify-between text-zinc-400">
              <span>Method</span>
              <span className="text-zinc-700 ">Rabobank</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Digital Delivery, Without the Friction",
      description: "Send software keys, digital files, downloads, or course materials immediately upon purchase. Generate dynamic license credentials and orchestrate checkouts from one centralized control center.",
      link: "/distribution/digital-product-delivery",
      themeColor: "pink",
      bgGradient: "from-pink-500/10 to-rose-500/10 hover:border-pink-500/40",
      accentBorder: "group-hover:border-pink-500/30",
      badgeColor: "bg-pink-50 text-pink-700 border-pink-200/50",
      glowFrom: "#fdf2f8",
      glowTo: "#fbcfe8",
      gradientFrom: "#f472b6",
      gradientTo: "#db2777",
      mockup: (
        <div className="w-full bg-white p-4 rounded-xl border border-zinc-200 shadow-inner flex flex-col gap-3 text-sm text-left">
          <div className="flex items-center gap-2 text-emerald-600 ">
            <CheckCircle2 className="w-4 h-4" strokeWidth={3} />
            <span>Order completed successfully</span>
          </div>
          <div className="bg-zinc-50 border border-zinc-200/60 p-2.5 rounded-lg flex items-center justify-between">
            <div className="flex flex-col gap-0.5">
              <span className="text-zinc-400">License key</span>
              <span className="text-zinc-800 uppercase text-[13px]">soli-88af-k92x-22b9</span>
            </div>
            <button className="bg-zinc-200 hover:bg-zinc-300 text-zinc-700 px-2.5 py-1.5 rounded transition-colors">Copy</button>
          </div>
        </div>
      ),
    },
    {
      title: "Physical Products & Custom Checkout",
      description: "Sell merch, hardware, or printed items alongside digital goods. Collect validated customer shipping details at checkout and trigger instant fulfillment callbacks to your logistics pipeline.",
      link: "/distribution/physical-products",
      themeColor: "amber",
      bgGradient: "from-amber-500/10 to-orange-500/10 hover:border-amber-500/40",
      accentBorder: "group-hover:border-amber-500/30",
      badgeColor: "bg-amber-50 text-amber-700 border-amber-200/50",
      glowFrom: "#fffbeb",
      glowTo: "#fde68a",
      gradientFrom: "#fbbf24",
      gradientTo: "#d97706",
      mockup: (
        <div className="w-full bg-white p-4 rounded-xl border border-zinc-200 shadow-inner flex flex-col gap-2.5 text-sm text-left">
          <div className="flex items-center justify-between text-zinc-400">
            <span>Order fulfillment</span>
            <span className="text-amber-600 ">Pending</span>
          </div>
          <div className="bg-zinc-50 border border-zinc-200/60 p-3 rounded-lg flex flex-col gap-2">
            <div className="flex justify-between text-zinc-600">
              <span className="text-zinc-800">Classic Logo Hoodie</span>
              <span>Qty: 1x</span>
            </div>
            <div className="flex justify-between text-zinc-400 border-t border-zinc-200/50 pt-2">
              <span>Shipping address</span>
              <span className="text-zinc-650 text-right ">123 Main St, New York, NY</span>
            </div>
          </div>
          <div className="flex justify-between items-center text-zinc-400 mt-1">
            <span>Fulfillment hook</span>
            <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 ">Triggered</span>
          </div>
        </div>
      ),
    },
  ];

  const gridId = useId();

  return (
    <div className="w-full py-20 border-b border-zinc-200 relative overflow-hidden bg-white">
      {/* Background Grid Pattern */}
      <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-full max-w-7xl pointer-events-none z-0 overflow-hidden px-6">
        <div className="absolute inset-0 [mask-image:radial-gradient(ellipse_55%_45%_at_50%_50%,#000_20%,transparent_100%)] opacity-[0.85]">
          <svg className="w-full h-full text-zinc-300/50" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id={gridId} width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="transparent" stroke="currentColor" strokeWidth="1" />
              </pattern>
            </defs>
            <rect fill={`url(#${gridId})`} width="100%" height="100%" />
          </svg>
        </div>
      </div>

      <div className="mx-auto px-6 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-20 relative">
          <h2 className="text-3xl sm:text-4xl text-zinc-900 mt-4 mb-4 leading-tight relative z-10">
            The Complete <br />
            <span className="text-zinc-400">Monetization Stack</span>
          </h2>
          <p className=" text-zinc-600 relative z-10">
            From payments to billing to digital delivery and physical logistics, handle every part of monetization without extra engineering or tooling clutter.
          </p>
        </div>

        {/* 2x2 Bento Grid Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {stacks.map((stack, idx) => (
            <MagicCard
              key={idx}
              mode="orb"
              glowFrom={stack.glowFrom}
              glowTo={stack.glowTo}
              gradientFrom={stack.gradientFrom}
              gradientTo={stack.gradientTo}
              className="rounded-3xl hover:shadow-[0_12px_40px_rgba(0,0,0,0.02)] transition-shadow duration-500"
            >
              <div className="p-8 flex flex-col justify-between min-h-[380px] h-full relative z-10">
                <div className="absolute inset-0 pointer-events-none opacity-[0.015] bg-[url('data:image/svg+xml;utf8,<svg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22><filter id=%22noise%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/></svg>')] bg-repeat rounded-3xl" />

                <div className="relative z-10 text-left">
                  <h4 className="text-lg text-zinc-950 mt-4 mb-3">
                    {stack.title}
                  </h4>
                  <p className="text-zinc-600/80 text-sm mb-8">
                    {stack.description}
                  </p>
                </div>

                <div className="relative mb-6 z-10 w-full">
                  {stack.mockup}
                </div>
              </div>
            </MagicCard>
          ))}
        </div>
      </div>
    </div>
  );
}
