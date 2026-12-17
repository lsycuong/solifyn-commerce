"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface StatCardProps {
  label: string;
  value: string | number;
  change?: string;
  trend?: "up" | "down";
  icon?: any;
  delay?: number;
  className?: string;
}

export function StatCard({ label, value, change, trend, icon: Icon, delay = 0, className }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={cn(
        "bg-white dark:bg-[#111] p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 transition-all group",
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className=" text-zinc-400 mb-1">{label}</p>
          <h3 className="text-xl  text-black dark:text-zinc-200 tracking-tighter">{value}</h3>
        </div>
        {change && (
          <div className={cn(
            "flex items-center gap-1  px-2.5 py-1 rounded-md",
            trend === 'up' ? 'text-emerald-500 bg-emerald-500/10' : 'text-amber-500 bg-amber-500/10'
          )}>
            {trend === 'up' ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            {change}
          </div>
        )}
      </div>

    </motion.div>
  );
}
