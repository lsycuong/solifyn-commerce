import React from "react";
import { TrendingUp, Tag, ArrowRight, FileText } from "lucide-react";

export default function FeatureIntro() {
  return (
    <div className="w-full bg-white relative pt-28 pb-36 overflow-hidden border-b border-zinc-200">
      {/* Dot-Grid Background Pattern */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.25] text-zinc-400"
        style={{
          backgroundImage: `radial-gradient(currentColor 1.2px, transparent 1.2px)`,
          backgroundSize: '20px 20px',
        }}
      />

      {/* Floating Decorative Elements */}
      {/* Chart Icon */}
      <div className="absolute left-[8%] top-[15%] w-11 h-11 bg-white border border-zinc-200 shadow-[0_4px_12px_rgba(0,0,0,0.03)] rounded-xl hidden md:flex items-center justify-center text-zinc-500 transform -rotate-12 hover:rotate-0 transition-transform duration-300 z-10 select-none">
        <TrendingUp className="w-5 h-5" strokeWidth={2} />
      </div>

      {/* Tag Icon */}
      <div className="absolute left-[15%] top-[40%] w-12 h-12 bg-white border border-zinc-200 shadow-[0_4px_12px_rgba(0,0,0,0.03)] rounded-xl hidden md:flex items-center justify-center text-zinc-500 transform rotate-6 hover:rotate-0 transition-transform duration-300 z-10 select-none">
        <Tag className="w-5 h-5" strokeWidth={2} />
      </div>

      {/* Arrow Icon */}
      <div className="absolute right-[18%] top-[18%] w-10 h-10 bg-white border border-zinc-200 shadow-[0_4px_12px_rgba(0,0,0,0.03)] rounded-xl hidden md:flex items-center justify-center text-zinc-500 transform rotate-12 hover:rotate-0 transition-transform duration-300 z-10 select-none">
        <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
      </div>

      {/* Document Icon */}
      <div className="absolute right-[10%] top-[45%] w-11 h-11 bg-white border border-zinc-200 shadow-[0_4px_12px_rgba(0,0,0,0.03)] rounded-xl hidden md:flex items-center justify-center text-zinc-500 transform -rotate-6 hover:rotate-0 transition-transform duration-300 z-10 select-none">
        <FileText className="w-4 h-4" strokeWidth={2} />
      </div>

      {/* Central Typography and Copy */}
      <div className="relative max-w-4xl mx-auto px-6 z-20 text-center sm:text-left">
        <h2 className="text-4xl sm:text-5xl lg:text-6xl tracking-tight text-zinc-900 leading-[1.15] mb-6">
          Monetization isn't just about billing. <br />
          <span
            className="text-zinc-400 animate-shiny-text bg-clip-text text-transparent bg-[linear-gradient(110deg,#a1a1aa,45%,#71717a,55%,#a1a1aa)] bg-[length:200%_100%]"
            style={{ "--shiny-width": "120px" } as React.CSSProperties}
          >
            It's about conversion.
          </span>
        </h2>
        <p className="text-lg text-zinc-600 max-w-xl font-normal leading-relaxed mx-auto sm:mx-0">
          Solifyn checkouts are built for conversion, enabling you to deliver beautiful, friction-free payment experiences that scale globally.
        </p>
      </div>
    </div>
  );
}
