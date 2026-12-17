import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function BentoGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid w-full auto-rows-[22rem] grid-cols-1 md:grid-cols-3 gap-6",
        className
      )}
    >
      {children}
    </div>
  );
}

export function BentoCard({
  name,
  className,
  background,
  Icon,
  description,
}: {
  name: string;
  className: string;
  background?: ReactNode;
  Icon?: any;
  description: string;
}) {
  return (
    <div
      key={name}
      className={cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white p-6 transition-all duration-300 ",
        className
      )}
    >
      {/* Dot grid pattern for SaaS texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.5] bg-[radial-gradient(#e4e4e7_1.5px,transparent_1.5px)] [background-size:16px_16px] z-0" />

      {/* Decorative Background */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {background}
      </div>

      {/* Noise filter overlay for rich texture */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.015] bg-[url('data:image/svg+xml;utf8,<svg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22><filter id=%22noise%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/></svg>')] bg-repeat z-0" />

      {/* Main Content Area */}
      <div className="pointer-events-none z-10 flex flex-col h-full justify-between">
        <div className={cn("flex flex-col", className.includes("md:col-span-2") ? "max-w-[55%] md:max-w-[50%]" : "max-w-[60%] sm:max-w-full")}>
          {/* Header row with Icon and Name */}
          <div className="flex items-center gap-3 mb-3">
            {Icon && (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white border border-zinc-200/80">
                <Icon className="h-5 w-5 text-zinc-950" />
              </div>
            )}
            <h3 className="text-lg font-medium text-zinc-950 tracking-tight">
              {name}
            </h3>
          </div>

          <p className="text-zinc-500 font-normal leading-relaxed">
            {description}
          </p>
        </div>
      </div>
    </div>
  );
}
