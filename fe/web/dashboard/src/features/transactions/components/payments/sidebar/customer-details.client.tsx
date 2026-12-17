import React from 'react';
import { Link } from "@/i18n/routing";
import { CopyButton } from "@/components/ui/CopyButton";

interface CustomerDetailsProps {
  payment: any;
  t: any;
  copyToClipboard: (text: string, e?: React.MouseEvent) => void;
}

export const CustomerDetails: React.FC<CustomerDetailsProps> = ({ payment, t, copyToClipboard }) => {
  const rawReason = payment.billing_reason || '';
  const planType = payment.plan?.planType || '';
  
  const isSubscription = planType === 'renewal' || planType === 'subscription' || 
    rawReason.includes('subscription') || rawReason === 'renewal' || rawReason === 'subscription_cycle';
  const isUsage = planType === 'usage_based' || planType === 'usage' || rawReason === 'usage_based' || rawReason === 'usage';
  
  const showMembership = (isSubscription || isUsage) && payment.membershipId;

  return (
    <div className="p-6 space-y-6">
      <h4 className=" text-zinc-900 dark:text-zinc-200">{t('sidebar.customerDetails')}</h4>
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.customerId')}</p>
            <div className="flex items-center gap-1.5 group/copy">
              <Link href={`/sales/customers/${payment.customer?.customer_id}`} className=" text-zinc-600 dark:text-zinc-300 truncate underline hover:text-blue-500 transition-colors">
                {payment.customer?.customer_id}
              </Link>
              <CopyButton value={payment.customer?.customer_id} />
            </div>
          </div>
          <div>
            <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.customerName')}</p>
            <Link href={`/sales/customers/${payment.customer?.customer_id}`} className=" text-zinc-600 dark:text-zinc-300 hover:text-blue-500 transition-colors">{payment.customer?.name}</Link>
          </div>
        </div>
        {showMembership && (
          <div>
            <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.membershipId')}</p>
            <div className="flex items-center gap-1.5 group/copy">
              <Link href={`/sales/subscriptions/${payment.membershipId}`} className=" text-zinc-600 dark:text-zinc-300 truncate underline hover:text-blue-500 transition-colors">
                {payment.membershipId}
              </Link>
              <CopyButton value={payment.membershipId} />
            </div>
          </div>
        )}
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.customerEmail')}</p>
          <p className="text-zinc-600 dark:text-zinc-300 truncate">{payment.customer?.email}</p>
        </div>
        <div>
          <p className=" text-zinc-700 dark:text-zinc-200 mb-1">{t('sidebar.billingInfo')}</p>
          <p className="text-zinc-700 dark:text-zinc-400 leading-relaxed">
            {payment.billing?.street}, {payment.billing?.city},<br />
            {payment.billing?.state} {payment.billing?.zipcode}
          </p>
        </div>
      </div>
    </div>
  );
};
