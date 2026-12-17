import { X, Check } from "lucide-react";

export default function Comparison() {
  const points = [
    "Global compliance via MoR partner network",
    "One platform for payments, billing, and distribution",
    "Seamless developer-first APIs and SDKs",
    "Centralized analytics for revenue & customer insights",
    "Friendlier on the pocket as a single stack",
    "Transparent, simple pricing with no hidden fees",
  ];

  const fragmentedTools = [
    "Stripe (Payments)",
    "Chargebee (Billing)",
    "TaxJar (Sales Tax)",
    "Sardine (Fraud)",
    "PartnerStack (Affiliates)",
  ];

  return (
    <div className="w-full bg-white py-24 border-b border-zinc-200 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-normal text-zinc-900 mt-4 mb-4 leading-tight">
            Stop piecing tools together. <br />
            <span className="text-zinc-400">Start growing with one platform.</span>
          </h2>
          <p className="text-zinc-500">
            Managing payments, billing, and distribution shouldn't mean juggling 6 to 10 different fragmented tools.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Fragmented stack column */}
          <div className="lg:col-span-5 border border-zinc-200 rounded-2xl p-8 relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none opacity-[0.015] bg-[url('data:image/svg+xml;utf8,<svg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22><filter id=%22noise%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/></svg>')] bg-repeat" />

            <div className="relative z-10">
              <h4 className="text-lg  text-zinc-950 mt-3 mb-6">Juggling Multiple Services</h4>
              <div className="space-y-4">
                {fragmentedTools.map((tool, idx) => (
                  <div
                    key={idx}
                    style={{
                      animation: "fadeIn 0.5s ease-out forwards",
                      animationDelay: `${idx * 80}ms`,
                      opacity: 0,
                    }}
                    className="flex items-center gap-3 text-sm text-zinc-600 line-through decoration-zinc-400"
                  >
                    <X className="w-4 h-4 text-zinc-400 shrink-0" strokeWidth={2.5} />
                    <span>{tool}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Spacer / vs */}
          <div className="lg:col-span-2 text-center text-sm  text-zinc-500">
            VS
          </div>

          {/* Unified stack column */}
          <div className="lg:col-span-5 bg-zinc-950 border border-zinc-800/80 rounded-2xl p-8 text-white  relative overflow-hidden group">
            {/* Pulsing Monochrome Glow Blob */}
            <div className="absolute right-0 top-0 w-[240px] h-[240px] bg-white/5 rounded-full blur-[80px] animate-pulse-glow" />
            <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('data:image/svg+xml;utf8,<svg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22><filter id=%22noise%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/></svg>')] bg-repeat" />

            <div className="relative z-10">
              <h4 className="text-lg  text-white mt-3 mb-6">Solifyn Payments</h4>
              <div className="space-y-4">
                {points.map((pt, idx) => (
                  <div
                    key={idx}
                    style={{
                      animation: "fadeIn 0.5s ease-out forwards",
                      animationDelay: `${idx * 80 + 200}ms`,
                      opacity: 0,
                    }}
                    className="flex items-start gap-3 text-sm text-zinc-300"
                  >
                    <Check className="w-4 h-4 text-zinc-200 shrink-0 mt-0.5" strokeWidth={3} />
                    <span>{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
