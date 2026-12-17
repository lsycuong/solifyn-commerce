'use client';

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";

interface ModeSwitcherProps {
  isLive: boolean;
  onModeSwitch: (isLive: boolean) => void;
  isCollapsed: boolean;
  tNav: (key: string) => string;
}

export function ModeSwitcher({ isLive, onModeSwitch, isCollapsed, tNav }: ModeSwitcherProps) {
  const [switchingTo, setSwitchingTo] = useState<'live' | 'test' | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSwitch = (mode: 'live' | 'test') => {
    if ((mode === 'live' && isLive) || (mode === 'test' && !isLive)) return;
    setSwitchingTo(mode);
    setTimeout(() => {
      onModeSwitch(mode === 'live');
      setSwitchingTo(null);
    }, 1200);
  };

  return (
    <>
      {mounted && typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {switchingTo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[99999] bg-white dark:bg-[#09090b] flex flex-col items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="flex flex-col items-center"
              >
                <h2 className="text-xl  text-gray-900 dark:text-zinc-200 tracking-tight mb-2">
                  Switching to {switchingTo} mode
                </h2>
                <p className="text-gray-500 dark:text-gray-400  animate-pulse">
                  Preparing your {switchingTo} environment...
                </p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      <div className="p-2 flex flex-col gap-2 overflow-hidden">
        <div className={`flex bg-white dark:bg-gray-200/10 rounded-[10px] border border-zinc-300 dark:border-white/15 ${isCollapsed ? "justify-center p-2" : ""}`}>
          {isCollapsed ? (
            <div
              onClick={() => handleSwitch(isLive ? 'test' : 'live')}
              className={`w-5 h-5 rounded-full animate-pulse cursor-pointer transition-colors ${!isLive ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]" : "bg-emerald-400"}`}
            />
          ) : (
            <div className="flex w-full gap-1">
              <button onClick={() => handleSwitch('test')}
                className={`flex-1 py-2.5 sm:py-1.5 px-2 min-h-[44px] sm:min-h-0 flex items-center justify-center rounded-lg transition-all cursor-pointer ${!isLive ? "bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-500" : "text-gray-500 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"}`}>
                {tNav('testMode')}
              </button>
              <button onClick={() => handleSwitch('live')}
                className={`flex-1 py-2.5 sm:py-1.5 px-2 min-h-[44px] sm:min-h-0 flex items-center justify-center rounded-lg transition-all cursor-pointer ${isLive ? "bg-emerald-300 dark:bg-emerald-300 text-emerald-700 dark:text-emerald-800" : "text-gray-500 dark:text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"}`}>
                {tNav('liveMode')}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
