"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  ChevronUp,
  ChevronDown,
  Megaphone,
  Zap,
  BookOpen,
  Box,
  ArrowRight
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "@/i18n/routing";

export function DashboardHeader() {
  const t = useTranslations('Dashboard');
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="space-y-6 mb-6">

      {/* What's New Collapsible Section */}
      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden transition-all duration-300">
        {/* Toggle Header */}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-between p-6 text-left focus:outline-none  transition-all cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Megaphone className="w-5 h-5 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400" />
            <h2 className="text-zinc-900 dark:text-zinc-200 flex items-center gap-2">
              {t('new')}
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            </h2>
          </div>
          <div className="p-1 rounded-lg hover:bg-zinc-200 dark:hover:bg-white/10 transition-colors">
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-zinc-600 dark:text-zinc-400 dark:text-zinc-400" />
            )}
          </div>
        </button>

        {/* Collapsible Content */}
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <div className="px-5 pb-5 pt-1 ">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {/* Card 1: Usage Based Billing */}
                  <div className="p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-white/10 transition-all">
                    <div className="space-y-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs  bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30">
                        <Zap className="w-3 h-3 fill-current" />
                        {t('newFeature')}
                      </span>
                      <h3 className="text-md text-zinc-900 dark:text-zinc-200">
                        {t('usageBilling.title')}
                      </h3>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {t('usageBilling.desc')}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 pt-5 mt-auto">
                      <Link
                        href="https://docs.solifyn.com/features/usage-based-billing/introduction"
                        target="_blank"
                        rel="noopener noreferrer"
                        className=" text-zinc-900 dark:text-zinc-200 hover:underline inline-flex items-center gap-1 group"
                      >
                        {t('learnMore')}
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                      <Link href="/products/create" className="px-3 py-1.5 text-xs font-medium rounded-lg bg-zinc-900 dark:bg-zinc-200 hover:bg-zinc-800 dark:hover:bg-white text-zinc-200 dark:text-zinc-950 transition-all active:scale-[0.98]">
                        {t('tryItNow')}
                      </Link>
                    </div>
                  </div>

                  {/* Card 2: Changelog Update */}
                  <div className="p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-white/10 transition-all ">
                    <div className="space-y-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs  bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30">
                        <BookOpen className="w-3 h-3" />
                        {t('changelog.label')}
                      </span>
                      <h3 className="text-md text-zinc-900 dark:text-zinc-200">
                        {t('changelog.title')}
                      </h3>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {t('changelog.desc')}
                      </p>
                    </div>
                    <div className="flex items-center pt-5 mt-auto">
                      <Link
                        href="https://docs.solifyn.com/changelog/recent"
                        target="_blank"
                        rel="noopener noreferrer"
                        className=" text-zinc-900 dark:text-zinc-200 hover:underline inline-flex items-center gap-1 group"
                      >
                        {t('learnMore')}
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </div>
                  </div>

                  {/* Card 3: Physical Product Payments */}
                  <div className="p-5 rounded-lg border border-zinc-200 dark:border-zinc-800 flex flex-col justify-between hover:border-zinc-300 dark:hover:border-white/10 transition-all ">
                    <div className="space-y-4">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs  bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30">
                        <Box className="w-3 h-3" />
                        {t('newFeature')}
                      </span>
                      <h3 className="text-md text-zinc-900 dark:text-zinc-200">
                        {t('physicalPayments.title')}
                      </h3>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {t('physicalPayments.desc')}
                      </p>
                    </div>
                    <div className="flex items-center pt-5 mt-auto">
                      <a
                        href="https://docs.solifyn.com/features/products"
                        className=" text-zinc-900 dark:text-zinc-200 hover:underline inline-flex items-center gap-1 group"
                      >
                        {t('learnMore')}
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
