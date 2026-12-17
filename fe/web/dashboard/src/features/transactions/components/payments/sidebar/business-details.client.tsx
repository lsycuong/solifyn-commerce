import React from 'react';
import { CopyButton } from "@/components/ui/CopyButton";

interface BusinessDetailsProps {
  payment: any;
  t: any;
  copyToClipboard: (text: string, e?: React.MouseEvent) => void;
}

export const BusinessDetails: React.FC<BusinessDetailsProps> = ({ payment, t, copyToClipboard }) => {
  return (
    <div className="p-6 space-y-6">
      <h4 className=" text-zinc-900 dark:text-zinc-200">{t('sidebar.businessDetails')}</h4>
      <div className="space-y-4">
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.businessName')}</p>
          <p className=" text-zinc-900 dark:text-zinc-200">{payment.businessName || '---'}</p>
        </div>
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.businessId')}</p>
          <div className="flex items-center gap-1.5 group/copy">
            <p className=" text-zinc-600 dark:text-zinc-300 truncate">{payment.businessId || '---'}</p>
            <CopyButton value={payment.businessId} />
          </div>
        </div>
      </div>
    </div>
  );
};
