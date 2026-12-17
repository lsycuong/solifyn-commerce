"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

type MaxWidthType = 
  | "max-w-md" 
  | "max-w-lg" 
  | "max-w-xl" 
  | "max-w-2xl" 
  | "max-w-3xl" 
  | "max-w-4xl" 
  | "max-w-5xl" 
  | "max-w-[50%]";

interface SideModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: React.ReactNode;
    description?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    maxWidth?: MaxWidthType;
    closeOnOutsideClick?: boolean;
}

const maxWidthMap: Record<MaxWidthType, string> = {
  "max-w-md": "sm:max-w-md",
  "max-w-lg": "sm:max-w-lg",
  "max-w-xl": "sm:max-w-xl",
  "max-w-2xl": "sm:max-w-2xl",
  "max-w-3xl": "sm:max-w-3xl",
  "max-w-4xl": "sm:max-w-4xl",
  "max-w-5xl": "sm:max-w-5xl",
  "max-w-[50%]": "sm:max-w-[50%]",
};

export function SideModal({
    isOpen,
    onClose,
    title,
    description,
    children,
    footer,
    maxWidth = "max-w-xl",
    closeOnOutsideClick = true
}: SideModalProps) {
    const resolvedWidthClass = maxWidthMap[maxWidth] || "sm:max-w-xl";

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex justify-end items-center sm:p-4">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                        onClick={closeOnOutsideClick ? onClose : undefined}
                    />
                    <motion.div
                        initial={{ x: "100%", opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: "100%", opacity: 0 }}
                        transition={{
                            type: "tween",
                            ease: [0.85, 0, 0.15, 1],
                            duration: 0.65
                        }}
                        className={`relative w-full ${resolvedWidthClass} bg-white sm:right-[1vh] dark:bg-[#0a0a0a] border-t sm:border border-zinc-200 dark:border-zinc-800 flex flex-col h-full sm:h-[95vh] sm:rounded-xl shadow-2xl`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/20">
                            <div className="space-y-1">
                                <h3 className="text-lg text-zinc-950 dark:text-zinc-200 tracking-tight">{title}</h3>
                                {description && <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 leading-relaxed">{description}</p>}
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className="p-1.5 rounded-md bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                            {children}
                        </div>

                        {footer && (
                            <div className="p-4 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/20">
                                {footer}
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}

