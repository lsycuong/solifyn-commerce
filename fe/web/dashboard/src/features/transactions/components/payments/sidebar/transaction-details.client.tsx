import React from 'react';
import { CopyButton } from "@/components/ui/CopyButton";

interface TransactionDetailsProps {
  payment: any;
  t: any;
  formatCurrency: (amount: number, currency?: string) => string;
  copyToClipboard: (text: string, e?: React.MouseEvent) => void;
}

export const TransactionDetails: React.FC<TransactionDetailsProps> = ({
  payment,
  t,
  copyToClipboard
}) => {
  return (
    <div className="p-6 space-y-6">
      <h4 className=" text-zinc-900 dark:text-zinc-200">{t('sidebar.transactionDetails')}</h4>
      <div className="grid grid-cols-2 gap-y-6 gap-x-4">
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.paymentId')}</p>
          <div className="flex items-center gap-1.5 group/copy">
            <p className=" text-zinc-600 dark:text-zinc-300 truncate">{payment.payment_id}</p>
            <CopyButton value={payment.payment_id} />
          </div>
        </div>
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.paymentDate')}</p>
          <p className=" text-zinc-900 dark:text-zinc-200">
            {new Date(payment.created_at).toLocaleDateString('en-GB', {
              day: 'numeric',
              month: 'short',
              hour: 'numeric',
              minute: 'numeric',
              hour12: true
            })}
          </p>
        </div>
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.paymentMethod')}</p>
          <p className=" text-zinc-900 dark:text-zinc-200 capitalize">{payment.payment_method || 'Card'}</p>
        </div>
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.paymentType')}</p>
          <div className="flex">
            {(() => {
              const rawReason = payment.billing_reason || '';
              const planType = payment.plan?.planType || '';
              
              const isSubscription = planType === 'renewal' || planType === 'subscription' || 
                rawReason.includes('subscription') || rawReason === 'renewal' || rawReason === 'subscription_cycle';
              const isUsage = planType === 'usage_based' || planType === 'usage' || rawReason === 'usage_based' || rawReason === 'usage';

              let badgeClasses = "bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
              let label = t('sidebar.oneTime');

              if (isUsage) {
                badgeClasses = "bg-red-50 text-red-700 border border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
                label = t('sidebar.usage') || "Usage";
              } else if (isSubscription) {
                badgeClasses = "bg-purple-50 text-purple-700 border border-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20";
                label = t('sidebar.subscription');
              }

              return (
                <span className={`px-2 py-0.5 rounded-md border ${badgeClasses}`}>
                  {label}
                </span>
              );
            })()}
          </div>
        </div>

      </div>
    </div>
  );
};
