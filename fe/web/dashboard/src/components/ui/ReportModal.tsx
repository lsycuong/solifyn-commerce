"use client";

import { useState } from "react";
import {
  Download, X, RefreshCw
} from "lucide-react";
import { motion } from "framer-motion";
import { DateRangePicker } from "./DateRangePicker";
import { toast } from "sonner";

interface ReportModalProps {
  onClose: () => void;
  onDownload: (startDate: string, endDate: string, filters: any) => Promise<void>;
  t: any;
  title: string;
  subtitle: string;
  children?: React.ReactNode;
  initialFilters?: any;
}

export function ReportModal({
  onClose,
  onDownload,
  t,
  title,
  subtitle,
  children,
  initialFilters = {}
}: ReportModalProps) {
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [filters, setFilters] = useState(initialFilters);

  const handleDownload = async () => {
    setLoading(true);
    try {
      await onDownload(startDate, endDate, filters);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Failed to download report.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
      />
      <motion.div
        initial={{ scale: 0.95, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.95, opacity: 0, y: 30 }}
        className="relative w-full max-w-4xl bg-white dark:bg-[#0d0d0d] rounded-xl shadow-2xl overflow-hidden border border-zinc-200 dark:border-white/10 flex flex-col max-h-[80vh]"
      >
        {/* Header */}
        <div className="p-2 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-200/[0.01]">
          <div className="flex items-center gap-6">
            <div className="w-10 h-10 rounded-md bg-black dark:bg-zinc-200 flex items-center justify-center text-zinc-200 dark:text-black shadow-xl">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl  text-black dark:text-zinc-200 tracking-tight">{title}</h3>
              <p className="text-zinc-600 dark:text-zinc-300 ">{subtitle}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 mr-2 bg-zinc-100 dark:bg-zinc-200/10 rounded-md transition-colors">
            <X className="w-4 h-4 text-zinc-900 dark:text-zinc-200" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto bg-zinc-50/30 dark:bg-black/20 p-5 space-y-12 custom-scrollbar">
          {/* Reporting Period */}
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-lg  text-black dark:text-zinc-200">{t('reports.sections.period') || 'Reporting Period'}</h4>
                <p className="text-zinc-600 dark:text-zinc-300 ">{t('reports.sections.periodDesc') || 'Select the date range for your generated report.'}</p>
              </div>
              {startDate && endDate && (
                <div className="flex items-center gap-2 px-2 py-1.5 bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 rounded-md">
                  <span className="text-emerald-600 dark:text-emerald-400">{startDate} — {endDate}</span>
                </div>
              )}
            </div>

            <DateRangePicker
              startDate={startDate}
              endDate={endDate}
              inline={true}
              onApply={(start, end) => {
                setStartDate(start);
                setEndDate(end);
              }}
              onClear={() => {
                setStartDate("");
                setEndDate("");
              }}
              t={t}
              className="w-full"
            />
          </div>

          {/* Additional Filters */}
          <div className="max-w-4xl mx-auto pt-8 border-t border-zinc-200 dark:border-white/10 space-y-8">
            <div>
              <h4 className="text-lg  text-black dark:text-zinc-200">{t('reports.sections.refinement') || 'Data Refinement'}</h4>
              <p className="text-zinc-600 dark:text-zinc-300 ">{t('reports.sections.refinementDesc') || 'Apply granular filters to narrow down your report data.'}</p>
            </div>

            {children}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 flex gap-4">
          <button
            onClick={onClose}
            className="flex-1 py-2 bg-white dark:bg-zinc-200/5  rounded-lg  text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-200  hover:bg-zinc-50 transition-all active:scale-[0.98]"
          >
            {t('reports.actions.cancel') || 'Cancel'}
          </button>
          <button
            onClick={handleDownload}
            disabled={loading || !startDate || !endDate}
            className="flex-1 py-2 bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg   flex items-center justify-center gap-3 hover:opacity-90 transition-all shadow-2xl active:scale-[0.98] disabled:opacity-20 disabled:cursor-not-allowed group"
          >
            {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Download className="w-5 h-5 group-hover:-translate-y-1 transition-transform" />}
            {t('reports.actions.generateReport') || 'Generate Report'}
          </button>
        </div>
      </motion.div>
    </div>
  );
}
