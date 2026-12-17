"use client";

import React from "react";
import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

interface ShinyButtonProps extends HTMLMotionProps<"button"> {
  children: React.ReactNode;
  className?: string;
}

export const ShinyButton = React.forwardRef<HTMLButtonElement, ShinyButtonProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <motion.button
        ref={ref}
        {...props}
        className={cn(
          "relative rounded-lg px-6 py-2.5 text-sm font-medium text-zinc-900 transition-all duration-300",
          "bg-zinc-100 border border-zinc-200",
          "shadow-[0_1px_2px_rgba(0,0,0,0.05)]",
          "overflow-hidden",
          className
        )}
      >
        <span className="relative z-10 block tracking-wide">{children}</span>
        <span
          className="absolute inset-0 block rounded-[inherit] bg-[linear-gradient(110deg,transparent,45%,rgba(255,255,255,0.6),55%,transparent)] bg-[length:200%_100%] animate-shiny-text pointer-events-none"
          style={{ "--shiny-width": "100px" } as React.CSSProperties}
        />
      </motion.button>
    );
  }
);

ShinyButton.displayName = "ShinyButton";
