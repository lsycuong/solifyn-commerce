"use client";

import { Info } from "lucide-react";
import { Tooltip } from "./Tooltip";

interface InfoTooltipProps {
  content: React.ReactNode;
  className?: string;
}

export function InfoTooltip({ content, className = "" }: InfoTooltipProps) {
  return (
    <Tooltip content={<span className="leading-relaxed">{content}</span>} position="top">
      <Info className={`w-3.5 h-3.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors cursor-help ${className}`} />
    </Tooltip>
  );
}
