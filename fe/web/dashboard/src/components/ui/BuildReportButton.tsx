"use client";

import { FileDown } from "lucide-react";

interface BuildReportButtonProps {
  onClick: () => void;
  label: string;
  className?: string;
}

export function BuildReportButton({ onClick, label, className = "" }: BuildReportButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 bg-zinc-100 dark:bg-zinc-800/70 rounded-lg text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 transition-all active:scale-[0.98] ${className}`}
    >
      <FileDown className="w-4 h-4" />
      {label}
    </button>
  );
}
