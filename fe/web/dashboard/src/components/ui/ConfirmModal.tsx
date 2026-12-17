"use client";

import React, { useCallback, useEffect } from "react";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, X } from "lucide-react";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  isDestructive?: boolean;
  isLoading?: boolean;
  confirmDisabled?: boolean;
}

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
} as const;

const modalVariants = {
  hidden: { opacity: 0, scale: 0.92, y: 24 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: "spring",
      damping: 28,
      stiffness: 350,
      mass: 0.8,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 12,
    transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
  },
} as const;

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText,
  cancelText,
  isDestructive = false,
  isLoading = false,
  confirmDisabled = false,
}) => {
  const tCommon = useTranslations('common');
  const finalConfirmText = confirmText || tCommon('confirm');
  const finalCancelText = cancelText || tCommon('close');

  // Close on Escape key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) onClose();
    },
    [isOpen, onClose]
  );

  const handlerRef = React.useRef(handleKeyDown);
  useEffect(() => {
    handlerRef.current = handleKeyDown;
  }, [handleKeyDown]);

  useEffect(() => {
    const handleEvent = (e: KeyboardEvent) => handlerRef.current(e);
    document.addEventListener("keydown", handleEvent);
    return () => document.removeEventListener("keydown", handleEvent);
  }, []);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-2">
          {/* Backdrop — light blur only */}
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
          />

          {/* Modal card */}
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative w-full max-w-md bg-white dark:bg-zinc-950 rounded-xl shadow-2xl border border-zinc-200 dark:border-zinc-800"
          >
            {/* Header / Icon */}
            <div className="pt-6 pb-4 px-8 flex justify-center">
              <div
                className={`size-14 rounded-xl flex items-center justify-center ${isDestructive
                  ? "bg-red-50 dark:bg-red-500/10 text-red-500"
                  : "bg-amber-50 dark:bg-amber-500/10 text-amber-500"
                  }`}
              >
                <AlertCircle className="size-7" />
              </div>
            </div>

            {/* Content */}
            <div className="px-8 pb-8 text-center">
              <h3 className="text-lg  text-zinc-900 dark:text-zinc-200 tracking-tight">
                {title}
              </h3>
              <div className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400  leading-relaxed">
                {description}
              </div>
            </div>

            {/* Actions */}
            <div className="px-5 pb-5 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="flex-1 px-3 bg-zinc-200 dark:bg-zinc-800 rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-700 py-2 text-zinc-600 dark:text-zinc-200 transition duration-300"
              >
                {finalCancelText}
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={isLoading || confirmDisabled}
                className={`flex-1 px-3 py-2 rounded-lg transition-all  active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${isDestructive
                  ? "bg-red-500 hover:bg-red-600 text-zinc-200"
                  : "bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black"
                  }`}
              >
                {isLoading && (
                  <div className="size-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                )}
                {finalConfirmText}
              </button>
            </div>

            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 p-1 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 rounded-md transition-all cursor-pointer"
            >
              <X className="size-4" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
