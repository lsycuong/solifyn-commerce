"use client";

import { motion, AnimatePresence } from "framer-motion";
import { XCircle, ArrowDownRight, ArrowUpRight, ExternalLink, FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { BalanceEntry } from "../../types";

interface Props {
  entry: BalanceEntry | null;
  onClose: () => void;
}

const EVENT_TYPE_COLORS: Record<string, string> = {
  payment: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
  refund: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:amber-400',
  refund_reversal: 'bg-teal-100 text-teal-700 dark:bg-teal-500/15 dark:text-teal-400',
  dispute: 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400',
  dispute_reversal: 'bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-400',
  tax: 'bg-slate-100 text-slate-700 dark:bg-slate-500/15 dark:text-slate-400',
  tax_reversal: 'bg-slate-100 text-slate-600 dark:bg-slate-500/15 dark:text-slate-400',
  payment_fees: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
  refund_fees: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-400',
  payout: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  withdrawal: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  payout_fees: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400',
};

export function BalancesDetails({ entry, onClose }: Props) {
  const bt = useTranslations('Balances');

  const formatEventType = (type: string) => {
    if (type === 'payout' || type === 'withdrawal') return 'Withdrawal';
    return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  return (
    <AnimatePresence>
      {entry && (
        <div className="fixed inset-0 z-[60] flex items-center justify-end p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="relative w-full max-w-lg bg-white dark:bg-[#0d0d0d] h-full rounded-xl shadow-xl overflow-hidden border border-zinc-200 dark:border-white/10 flex flex-col"
          >
            <div className="p-3 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <div>
                <h3 className="text-lg  text-black dark:text-zinc-200 tracking-tight">{bt('details.title')}</h3>
                <p className=" text-zinc-600 dark:text-zinc-300 tracking-widest leading-none mt-1">#{entry.id}</p>
              </div>
              <button onClick={onClose} className="p-3 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-xl transition-colors">
                <XCircle className="w-6 h-6 text-zinc-400" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Amount display */}
              <div className="flex flex-col items-center text-center space-y-4 py-8 bg-zinc-50/50 dark:bg-zinc-200/[0.01] rounded-xl border border-zinc-100 dark:border-zinc-800">
                <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full  ${entry.is_credit ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400'}`}>
                  {entry.is_credit ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                  {entry.is_credit ? bt('table.credit') : bt('table.debit')}
                </span>
                <h2 className={`text-xl  tracking-tighter ${entry.is_credit ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                  {entry.is_credit ? '+' : '-'}{entry.amount.toLocaleString('en-US', { style: 'currency', currency: entry.currency || 'USD' })}
                </h2>
                <span className={`inline-flex items-center px-3 py-1 rounded-lg  ${EVENT_TYPE_COLORS[entry.event_type] || 'bg-zinc-100 text-zinc-600 dark:bg-zinc-200/5 dark:text-zinc-400'}`}>
                  {formatEventType(entry.event_type)}
                </span>
              </div>

              {/* Info grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-200/[0.01] border border-zinc-100 dark:border-zinc-800">
                  <p className=" text-zinc-400 tracking-widest mb-1">{bt('details.currency')}</p>
                  <p className=" text-zinc-900 dark:text-zinc-200">{entry.currency}</p>
                </div>
                <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-200/[0.01] border border-zinc-100 dark:border-zinc-800">
                  <p className=" text-zinc-400 tracking-widest mb-1">{bt('details.createdAt')}</p>
                  <p className=" text-zinc-900 dark:text-zinc-200">{new Date(entry.created_at).toLocaleString()}</p>
                </div>
                <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-200/[0.01] border border-zinc-100 dark:border-zinc-800">
                  <p className=" text-zinc-400 tracking-widest mb-1">{bt('details.beforeBalance')}</p>
                  <p className=" text-zinc-900 dark:text-zinc-200">
                    {entry.before_balance != null ? entry.before_balance.toLocaleString('en-US', { style: 'currency', currency: entry.currency || 'USD' }) : 'N/A'}
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-200/[0.01] border border-zinc-100 dark:border-zinc-800">
                  <p className=" text-zinc-400 tracking-widest mb-1">{bt('details.afterBalance')}</p>
                  <p className=" text-zinc-900 dark:text-zinc-200">
                    {entry.after_balance != null ? entry.after_balance.toLocaleString('en-US', { style: 'currency', currency: entry.currency || 'USD' }) : 'N/A'}
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-zinc-50 dark:bg-zinc-200/[0.01] border border-zinc-100 dark:border-zinc-800 col-span-2">
                  <p className=" text-zinc-400 tracking-widest mb-1">{bt('details.usdEquivalent')}</p>
                  <p className=" text-zinc-900 dark:text-zinc-200">
                    {entry.usd_equivalent_amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                  </p>
                </div>
              </div>

              {/* Reference & Description */}
              {entry.reference_object_id && (
                <div className="space-y-3">
                  <h4 className=" text-zinc-400 tracking-widest flex items-center gap-2">
                    <ExternalLink className="w-3.5 h-3.5" />
                    {bt('details.referenceId')}
                  </h4>
                  <div className="p-4 rounded-xl bg-zinc-100/50 dark:bg-zinc-200/5 border border-zinc-200 dark:border-white/10">
                    <span className=" text-zinc-600 dark:text-zinc-300 break-all">{entry.reference_object_id}</span>
                  </div>
                </div>
              )}

              {entry.description && (
                <div className="space-y-3">
                  <h4 className=" text-zinc-400 tracking-widest flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5" />
                    {bt('details.description')}
                  </h4>
                  <div className="p-5 rounded-xl bg-zinc-100/50 dark:bg-zinc-200/5 border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 leading-relaxed ">
                    {entry.description}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
