import React from 'react';
import { ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface PaymentBreakdownProps {
  payment: any;
  breakdown: any;
  t: any;
  formatCurrency: (amount: number, currency?: string) => string;
  isTaxExpanded: boolean;
  setIsTaxExpanded: (v: boolean) => void;
  isFeesExpanded: boolean;
  setIsFeesExpanded: (v: boolean) => void;
}

export const PaymentBreakdown: React.FC<PaymentBreakdownProps> = ({
  payment,
  breakdown,
  t,
  formatCurrency,
  isTaxExpanded,
  setIsTaxExpanded,
  isFeesExpanded,
  setIsFeesExpanded
}) => {
  return (
    <section className="space-y-6">
      <h3 className=" text-zinc-900 dark:text-zinc-200">{t('breakdown.title')}</h3>
      <div className="space-y-0 border-t border-zinc-200 dark:border-white/10">
        <div className="flex items-center justify-between py-4 border-b border-zinc-100 dark:border-zinc-800">
          <span className="text-zinc-600 dark:text-zinc-300 ">{t('breakdown.payment')}</span>
          <span className="  text-zinc-900 dark:text-zinc-200">{formatCurrency(breakdown.paymentAmount, payment.currency)}</span>
        </div>

        {breakdown.refundAmount !== 0 && (
          <div className="flex items-center justify-between py-4 border-b border-zinc-100 dark:border-zinc-800">
            <span className="text-zinc-600 dark:text-zinc-300 ">{t('breakdown.refund')}</span>
            <span className="  text-zinc-900 dark:text-zinc-200">
              {breakdown.refundAmount < 0 ? '-' : ''}{formatCurrency(breakdown.refundAmount, payment.currency)}
            </span>
          </div>
        )}

        <div className="space-y-0">
          <div
            className="flex items-center justify-between py-4 border-b border-zinc-100 dark:border-zinc-800 group cursor-pointer"
            onClick={() => setIsTaxExpanded(!isTaxExpanded)}
          >
            <div className="flex items-center gap-2">
              <ChevronRight className={`w-4 h-4 text-zinc-400 transition-transform ${isTaxExpanded ? 'rotate-90' : ''}`} />
              <span className="text-zinc-600 dark:text-zinc-300 ">{t('breakdown.tax')}</span>
            </div>
            <span className="  text-zinc-900 dark:text-zinc-200">
              {breakdown.taxAmount < 0 ? '-' : ''}{formatCurrency(breakdown.taxAmount, payment.currency)}
            </span>
          </div>
          <AnimatePresence>
            {isTaxExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden bg-zinc-50/50 dark:bg-zinc-200/[0.02] pl-8"
              >
                <div className="flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-800 pr-4">
                  <span className="text-zinc-400">{t('breakdown.tax')}</span>
                  <span className=" text-zinc-400">
                    {breakdown.taxDetails.tax < 0 ? '-' : ''}{formatCurrency(breakdown.taxDetails.tax, payment.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-800 pr-4">
                  <span className="text-zinc-400">{t('breakdown.taxReversal')}</span>
                  <span className=" text-zinc-400">
                    {breakdown.taxDetails.reversal < 0 ? '-' : ''}{formatCurrency(breakdown.taxDetails.reversal, payment.currency)}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-0">
          <div
            className="flex items-center justify-between py-4 border-b border-zinc-100 dark:border-zinc-800 group cursor-pointer"
            onClick={() => setIsFeesExpanded(!isFeesExpanded)}
          >
            <div className="flex items-center gap-2">
              <ChevronRight className={`w-4 h-4 text-zinc-400 transition-transform ${isFeesExpanded ? 'rotate-90' : ''}`} />
              <span className="text-zinc-600 dark:text-zinc-300 ">{t('breakdown.fees')}</span>
            </div>
            <span className="  text-zinc-900 dark:text-zinc-200">
              {breakdown.feeAmount < 0 ? '-' : ''}{formatCurrency(breakdown.feeAmount, payment.currency)}
            </span>
          </div>
          <AnimatePresence>
            {isFeesExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden bg-zinc-50/50 dark:bg-zinc-200/[0.02] pl-8"
              >
                {breakdown.feeDetails.items.map((item: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between py-3 border-b border-zinc-100 dark:border-zinc-800 pr-4">
                    <span className="text-zinc-400">{item.name.startsWith('breakdown.') ? t(item.name) : item.name}</span>
                    <span className=" text-zinc-400">
                      -{formatCurrency(item.amount, payment.currency)}
                    </span>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-between py-6">
          <span className="text-base  text-zinc-900 dark:text-zinc-200">{t('breakdown.netAmount')}</span>
          <span className="text-xl   text-zinc-900 dark:text-zinc-200">
            {breakdown.netAmount < 0 ? '-' : ''}{formatCurrency(breakdown.netAmount, payment.currency)}
          </span>
        </div>
      </div>
    </section>
  );
};
