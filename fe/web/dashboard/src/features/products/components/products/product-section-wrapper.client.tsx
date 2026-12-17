"use client";

import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";

interface SectionProps {
  id: string;
  title: React.ReactNode;
  description: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  icon?: React.ReactNode;
  isLast?: boolean;
}

export function Section({ id, title, description, isOpen, onToggle, children, icon, isLast }: SectionProps) {
  return (
    <section id={id} className={`transition-all ${!isLast ? "border-b border-zinc-100 dark:border-zinc-800/50" : ""}`}>
      <div
        onClick={onToggle}
        className="px-6 py-5 flex items-center justify-between cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-colors"
      >
        <div className="flex items-center gap-4">
          {icon && <div className="text-zinc-400">{icon}</div>}
          <div className="space-y-0.5">
            <h2 className=" text-zinc-950 dark:text-zinc-200">{title}</h2>
            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{description}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isOpen ? <ChevronUp className="w-4.5 h-4.5 text-zinc-400" /> : <ChevronDown className="w-4.5 h-4.5 text-zinc-400" />}
        </div>
      </div>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeInOut" }}
          >
            <div className="p-6 md:p-8 pt-2">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
