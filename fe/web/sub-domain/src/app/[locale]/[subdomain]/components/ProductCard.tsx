import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getCurrencySymbol, getCurrencyDivisor } from '@/lib/currencies';
import { useTranslations } from 'next-intl';

interface ProductCardProps {
  product: any;
  onBuyNow: (product: any) => void;
  loading: boolean;
}

export function ProductCard({ product, onBuyNow, loading }: ProductCardProps) {
  const { locale, subdomain } = useParams();
  const t = useTranslations('Storefront');
  const detailUrl = `/${locale}/${subdomain}/product/${product.id}`;

  const getLetterAvatarConfig = (name: string) => {
    const char = name ? name.trim().charAt(0).toUpperCase() : '?';
    const charCode = char.charCodeAt(0);
    const palettes = [
      { bg: 'from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 text-zinc-800 dark:text-zinc-200' },
      { bg: 'from-stone-100 to-stone-200 dark:from-stone-800 dark:to-stone-900 text-stone-800 dark:text-stone-200' },
      { bg: 'from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 text-slate-800 dark:text-slate-200' },
    ];
    const index = charCode % palettes.length;
    return { char, bgClass: palettes[index].bg };
  };

  const formatPeriodShort = (days: number | null) => {
    if (!days) return t('periodShort.month');
    if (days % 365 === 0) {
      const years = days / 365;
      return years === 1 ? t('periodShort.year') : `${years} ${t('periodShort.years')}`;
    }
    if (days % 30 === 0) {
      const months = days / 30;
      return months === 1 ? t('periodShort.month') : `${months} ${t('periodShort.months')}`;
    }
    if (days % 7 === 0) {
      const weeks = days / 7;
      return weeks === 1 ? t('periodShort.week') : `${weeks} ${t('periodShort.weeks')}`;
    }
    return `${days} ${t('periodShort.days')}`;
  };

  const hasImage = !!(product.imageUrl || product.coverImage || product.image_url);
  const avatarConfig = getLetterAvatarConfig(product.title || product.name || 'P');

  return (
    <div className="group rounded-xl bg-white dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-900 overflow-hidden hover:border-zinc-300 dark:hover:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-all duration-300 flex flex-col justify-between">
      <div>
        <Link href={detailUrl}>
          <div className="aspect-[16/10] bg-zinc-100 dark:bg-zinc-900 relative overflow-hidden border-b border-zinc-100 dark:border-zinc-900/80">
            {hasImage ? (
              <img
                src={product.imageUrl || product.coverImage || product.image_url}
                alt={product.title || product.name}
                className="w-full h-full object-cover transition-transform duration-500 "
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${avatarConfig.bgClass} text-5xl font-extrabold select-none`}>
                {avatarConfig.char}
              </div>
            )}
          </div>
        </Link>

        <div className="px-4 py-4 space-y-2">
          <Link href={detailUrl}>
            <h3 className="text-xl text-zinc-900 dark:text-zinc-200 group-hover:text-black dark:group-hover:text-zinc-200">
              {product.title || product.name}
            </h3>
          </Link>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 font-light line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        </div>
      </div>

      <div className="p-4 flex items-center justify-between border-t border-zinc-200 dark:border-zinc-800">
        <div className="space-y-0.5">
        {(() => {
          const divisor = getCurrencyDivisor(product.currency || 'USD');
          const basePrice = Number(product.basePrice || product.price || 0);
          const discountPercent = Number(product.discount || 0); // e.g. 10
          const decimals = divisor === 1 ? 0 : 2;

          return discountPercent > 0 ? (
            <div className="flex flex-col">
              <span className="text-zinc-400 line-through text-xs">
                {getCurrencySymbol(product.currency || 'USD')}{basePrice.toFixed(decimals)}
                {product.pricingType !== 'one_time' && ` / ${formatPeriodShort(product.billingPeriod || product.expirationDays)}`}
              </span>
              <span className="text-emerald-500 text-base sm:text-lg font-semibold">
                {getCurrencySymbol(product.currency || 'USD')}{(basePrice * (1 - discountPercent / 100)).toFixed(decimals)}
                {product.pricingType !== 'one_time' && ` / ${formatPeriodShort(product.billingPeriod || product.expirationDays)}`}
              </span>
            </div>
          ) : (
            <p className="text-zinc-900 dark:text-zinc-200 text-base sm:text-lg font-semibold">
              {getCurrencySymbol(product.currency || 'USD')}{basePrice.toFixed(decimals)}
              {product.pricingType !== 'one_time' && ` / ${formatPeriodShort(product.billingPeriod || product.expirationDays)}`}
            </p>
          );
        })()}
        </div>

        <button
          onClick={() => onBuyNow(product)}
          disabled={loading}
          className="h-9 px-4 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-all active:scale-95 shadow-lg flex items-center justify-center gap-1.5 disabled:opacity-50 text-sm font-medium cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4.5 h-4.5 animate-spin" />
          ) : (
            t('buyNow')
          )}
        </button>
      </div>
    </div>
  );
}
