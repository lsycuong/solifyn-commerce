import React from 'react';
import { Download, Undo2 } from "lucide-react";
import { Link } from "@/i18n/routing";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface PaymentHeroProps {
  payment: any;
  breakdown: any;
  t: any;
  formatCurrency: (amount: number, currency?: string) => string;
  onDownloadInvoice: () => void;
  onInitiateRefund: () => void;
}

export const PaymentHero: React.FC<PaymentHeroProps> = ({
  payment,
  breakdown,
  t,
  formatCurrency,
  onDownloadInvoice,
  onInitiateRefund
}) => {
  return (
    <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-4">
      <div className="space-y-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl  text-black dark:text-zinc-200 tracking-tight">
            {formatCurrency(breakdown.paymentAmount, payment.currency)}
          </h1>
          <StatusBadge status={payment.status} t={t} className="mt-2" />
        </div>
        <p className="text-zinc-600 dark:text-zinc-300 ">
          charged to <Link href={`/sales/customers/${payment.customer?.id}`} className="text-zinc-900 dark:text-zinc-200 underline cursor-pointer hover:text-blue-500 transition-colors">{payment.customer?.name}</Link>
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={onDownloadInvoice}
          className="flex items-center justify-center gap-2.5 px-4 py-2.5 sm:py-2 dark:bg-zinc-200/5 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-900 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-200/10 transition-all disabled:opacity-50 min-h-[44px] sm:min-h-0 text-xs sm:text-sm"
        >
          <Download className="w-4 h-4 shrink-0" />
          {t('actions.downloadInvoice')}
        </button>
        <button
          onClick={onInitiateRefund}
          disabled={!(payment.status === 'succeeded' || payment.status === 'partially_refunded' || payment.status === 'dispute_won') || payment.refundable === false}
          className="flex items-center justify-center gap-2.5 px-4 py-2.5 sm:py-2 dark:bg-zinc-200/5 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-900 dark:text-zinc-200 hover:bg-zinc-200 dark:hover:bg-zinc-200/10 transition-all disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px] sm:min-h-0 text-xs sm:text-sm"
        >
          <Undo2 className="w-4 h-4 shrink-0" />
          {t('actions.initiateRefund')}
        </button>
      </div>
    </div>
  );
};
