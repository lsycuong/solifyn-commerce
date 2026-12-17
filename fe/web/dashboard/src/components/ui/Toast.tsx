"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface ToastProps {
  isOpen: boolean;
  onClose: () => void;
  message: string;
  type?: "success" | "error";
  duration?: number;
}

export function Toast({
  isOpen,
  onClose,
  message,
  type = "success",
  duration = 3000,
}: ToastProps) {
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [isOpen, duration, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[9999]"
        >
          <div className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-2xl shadow-2xl border min-w-[320px] backdrop-blur-xl",
            type === "success"
              ? "bg-white/90 dark:bg-zinc-900/90 border-emerald-500/20 text-emerald-600 dark:text-emerald-400"
              : "bg-white/90 dark:bg-zinc-900/90 border-red-500/20 text-red-600 dark:text-red-400"
          )}>
            <div className={cn(
              "p-1.5 rounded-full",
              type === "success" ? "bg-emerald-500/10" : "bg-red-500/10"
            )}>
              {type === "success" ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <XCircle className="w-5 h-5" />
              )}
            </div>

            <p className=" flex-1 tracking-tight">
              {message}
            </p>

            <button
              onClick={onClose}
              className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors text-zinc-400"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
