import React from 'react';
import { CopyButton } from "@/components/ui/CopyButton";

interface MetadataSectionProps {
  payment: any;
  t: any;
  copyToClipboard: (text: string, e?: React.MouseEvent) => void;
}

export const MetadataSection: React.FC<MetadataSectionProps> = ({ payment, t, copyToClipboard }) => {
  return (
    <div className="p-6 space-y-6">
      <h4 className=" text-zinc-900 dark:text-zinc-200">{t('details.metadata')}</h4>
      <div className="grid grid-cols-2 gap-y-6 gap-x-4">
        {payment.metadata && Object.keys(payment.metadata).length > 0 ? (
          Object.entries(payment.metadata).map(([key, value]: [string, any]) => (
            <div key={key} className="col-span-2">
              <p className=" text-zinc-600 dark:text-zinc-200 mb-1 capitalize">{key.replace(/_/g, ' ')}</p>
              <div className="flex items-center gap-1.5 group/copy">
                <p className=" text-zinc-600 dark:text-zinc-300 break-all">{String(value)}</p>
                <CopyButton value={String(value)} />
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-2">
            <p className="text-zinc-600 dark:text-zinc-300 italic">{t('details.noMetadata')}</p>
          </div>
        )}
      </div>
    </div>
  );
};
