import React from 'react';

interface CardInformationProps {
  payment: any;
  t: any;
}

export const CardInformation: React.FC<CardInformationProps> = ({ payment, t }) => {
  return (
    <div className="p-6 space-y-6">
      <h4 className=" text-zinc-900 dark:text-zinc-200">{t('sidebar.cardInformation')}</h4>
      <div className="grid grid-cols-2 gap-6">
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.cardLastFour')}</p>
          <div className="flex items-center gap-2">
            <span className="  text-zinc-900 dark:text-zinc-200">{payment.card_last_four || '4242'}</span>
          </div>
        </div>
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.cardNetwork')}</p>
          <p className=" text-zinc-900 dark:text-zinc-200 capitalize">{payment.card_network || 'visa'}</p>
        </div>
        <div>
          <p className=" text-zinc-600 dark:text-zinc-200 mb-1">{t('sidebar.cardType')}</p>
          <p className=" text-zinc-900 dark:text-zinc-200 capitalize">{payment.card_type || 'credit'}</p>
        </div>
      </div>
    </div>
  );
};
