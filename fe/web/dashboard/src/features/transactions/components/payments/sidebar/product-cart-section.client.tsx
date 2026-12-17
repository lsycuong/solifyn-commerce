import React from 'react';
import { Link } from "@/i18n/routing";

interface ProductCartSectionProps {
  payment: any;
  t: any;
  formatCurrency: (amount: number, currency?: string) => string;
}

export const ProductCartSection: React.FC<ProductCartSectionProps> = ({ payment, t, formatCurrency }) => {
  if (!payment.product_cart || payment.product_cart.length === 0) return null;

  return (
    <div className="p-6 space-y-6">
      <h4 className="text-zinc-900 dark:text-zinc-200">{t('sidebar.products')}</h4>
      <div className="space-y-8">
        {payment.product_cart.slice(0, 1).map((item: any, idx: number) => (
          <div key={idx} className="space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-zinc-600 dark:text-zinc-200 mb-0.5">Product</p>
                {item.id ? (
                  <Link href={`/products/${item.id}`} className="text-zinc-900 dark:text-zinc-200 underline decoration-zinc-400/50 decoration-dotted underline-offset-4 hover:text-blue-500 transition-colors">
                    {item.name || 'Digital product'}
                  </Link>
                ) : (
                  <span className="text-zinc-900 dark:text-zinc-200">
                    {item.name || 'Digital product'}
                  </span>
                )}
              </div>
              <div className="text-right">
                <p className="text-zinc-600 dark:text-zinc-200 mb-0.5">{t('sidebar.qty')}</p>
                <p className="text-zinc-900 dark:text-zinc-200">{item.quantity}</p>
              </div>
            </div>
            <div>
              <p className="text-zinc-600 dark:text-zinc-200 mb-0.5">{t('sidebar.price')}</p>
              <div className="flex items-center justify-between">
                <p className="text-zinc-900 dark:text-zinc-200">
                  {formatCurrency(item.price || payment.total_amount, payment.currency)}
                </p>
                {item.pricingType && (() => {
                  const type = item.pricingType.toLowerCase();
                  const isSubscription = type === 'renewal' || type === 'subscription';
                  const isUsage = type === 'usage_based' || type === 'usage';
                  
                  let badgeClasses = "bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
                  let label = t('sidebar.oneTime');

                  if (isSubscription) {
                    badgeClasses = "bg-purple-50 text-purple-700 border border-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20";
                    label = t('sidebar.subscription');
                  } else if (isUsage) {
                    badgeClasses = "bg-red-50 text-red-700 border border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
                    label = t('sidebar.usage') || "Usage";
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
        ))}
      </div>
    </div>
  );
};
