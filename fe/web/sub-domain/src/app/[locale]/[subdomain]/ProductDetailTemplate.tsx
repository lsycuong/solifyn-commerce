'use client';

import { useState, useEffect } from 'react';
import { ArrowLeft, ShoppingBag, ShieldAlert, Sparkles, Loader2 } from 'lucide-react';
import { getCurrencySymbol, getCurrencyDivisor } from '@/lib/currencies';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { toast } from 'sonner';
import { CheckoutModal } from '@/components/CheckoutModal';
import { useTheme } from 'next-themes';
import { useTranslations } from 'next-intl';

interface ProductDetailTemplateProps {
  merchant: any;
  product: any;
}

export default function ProductDetailTemplate({ merchant, product }: ProductDetailTemplateProps) {
  const { locale, subdomain } = useParams();
  const { resolvedTheme } = useTheme();
  const t = useTranslations('Storefront.productDetail');

  const divisor = getCurrencyDivisor(product.currency || 'USD');
  const basePrice = Number(product.price);
  const discountPercent = Number(product.discount || 0); // e.g. 10
  const decimals = divisor === 1 ? 0 : 2;

  const [customPrice, setCustomPrice] = useState<string>(basePrice.toFixed(decimals));
  const [priceError, setPriceError] = useState<string>('');
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string>('');
  const [loadingCheckout, setLoadingCheckout] = useState(false);
  const [userProfile, setUserProfile] = useState<{ email?: string } | null>(null);

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('customer_token') : null;
    if (token) {
      apiFetch('/auth/me')
        .then((u: any) => {
          if (u && u.email) {
            setUserProfile(u);
          }
        })
        .catch((e) => {
          console.error("Failed to fetch user profile in ProductDetailTemplate:", e);
        });
    }
  }, []);

  let finalPrice = basePrice;
  let hasDiscount = discountPercent > 0;

  if (hasDiscount) {
    finalPrice = basePrice * (1 - discountPercent / 100);
  }

  // Handle Pay What You Want validation
  const handlePriceChange = (val: string) => {
    setCustomPrice(val);
    const parsed = parseFloat(val);
    if (isNaN(parsed) || parsed < basePrice) {
      setPriceError(t('minPriceError', { minPrice: `${getCurrencySymbol(product.currency || 'USD')}${basePrice.toFixed(decimals)}` }));
    } else {
      setPriceError('');
    }
  };

  const handleBuyNow = async () => {
    if (product.payWhatYouWant) {
      const parsed = parseFloat(customPrice);
      if (isNaN(parsed) || parsed < basePrice) {
        setPriceError(t('minPriceError', { minPrice: `${getCurrencySymbol(product.currency || 'USD')}${basePrice.toFixed(decimals)}` }));
        return;
      }
    }

    const isProductFree = product.isFree || finalPrice === 0;
    console.log("[CheckoutDebug] handleBuyNow clicked. isProductFree:", isProductFree, "product.isFree:", product.isFree, "finalPrice:", finalPrice, "userProfileEmail:", userProfile?.email);

    if (isProductFree) {
      setSessionId("free_checkout");
      setCheckoutUrl("");
      setIsCheckoutOpen(true);
      return;
    }

    setLoadingCheckout(true);
    try {
      const aff = localStorage.getItem('solifyn_aff') || undefined;
      const customPriceVal = product.payWhatYouWant ? parseFloat(customPrice) : undefined;

      const res = await apiFetch('/checkout/create', {
        method: 'POST',
        body: {
          productId: product.id,
          quantity: 1,
          customPrice: customPriceVal,
          aff,
          customerEmail: userProfile?.email || undefined,
        },
      });

      if (res.error) {
        toast.error(res.error);
      } else if (res.isFree || res.status === 'completed') {
        // Free product: backend completes immediately, show success directly
        toast.success(t('purchaseSuccess'));
      } else if (res.session_id || res.whopSessionId) {
        setSessionId(res.session_id || res.whopSessionId);
        setCheckoutUrl(res.checkout_url || '');
        setIsCheckoutOpen(true);
      } else {
        toast.error(t('checkoutError'));
      }
    } catch (e: any) {
      console.error(e);
      toast.error(e.message || t('purchaseError'));
    } finally {
      setLoadingCheckout(false);
    }
  };

  const config = merchant?.storePage?.config || merchant?.config || {};
  const storeName = config?.content?.nav?.storeName || merchant?.storeName || merchant?.title || merchant?.name || 'Official Store';

  const getLetterAvatarConfig = (name: string) => {
    const char = name ? name.trim().charAt(0).toUpperCase() : '?';
    const charCode = char.charCodeAt(0);
    const palettes = [
      { bg: 'from-zinc-150 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 text-zinc-800 dark:text-zinc-200' },
      { bg: 'from-stone-150 to-stone-250 dark:from-stone-850 dark:to-stone-900 text-stone-800 dark:text-stone-200' },
      { bg: 'from-slate-150 to-slate-250 dark:from-slate-800 dark:to-slate-900 text-slate-800 dark:text-slate-200' },
    ];
    const index = charCode % palettes.length;
    return { char, bgClass: palettes[index].bg };
  };

  const hasImage = !!(product.imageUrl || product.coverImage || product.image_url);
  const avatarConfig = getLetterAvatarConfig(product.name || 'P');

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 font-sans selection:bg-zinc-800 selection:text-zinc-200 antialiased">
      {/* Navigation */}
      <nav className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900">
        <Link
          href={`/${locale}/${subdomain}`}
          className="inline-flex items-center gap-2   text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('backToStore')}
        </Link>
        <span className="text-sm  tracking-wide text-zinc-900 dark:text-zinc-200">{storeName}</span>
      </nav>

      {/* Main Container */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16">
          {/* Left Column: Image */}
          <div className="flex flex-col space-y-4">
            <div className="aspect-[4/3] w-full rounded-2xl overflow-hidden bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-900 relative ">
              {hasImage ? (
                <img
                  src={product.imageUrl || product.coverImage || product.image_url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${avatarConfig.bgClass} text-7xl font-extrabold select-none`}>
                  {avatarConfig.char}
                </div>
              )}
              <span className="absolute top-4 left-4 px-2.5 py-0.5    rounded-full border bg-white/95 dark:bg-zinc-950/90 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-800">
                {product.pricingType === 'one_time' ? t('paymentTypeOneTime') : t('paymentTypeSubscription')}
              </span>
            </div>
          </div>

          {/* Right Column: Info & Purchase */}
          <div className="flex flex-col justify-between space-y-8">
            <div className="space-y-6">
              <div className="space-y-2">

                <h1 className="text-2xl md:text-3xl  tracking-tight text-zinc-900 dark:text-zinc-200 leading-tight">
                  {product.name}
                </h1>
              </div>

              {/* Price Area */}
              <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/30 border border-zinc-200 dark:border-zinc-900 space-y-4">
                <span className="  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400  block">{t('price')}</span>

                {product.payWhatYouWant ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('payWhatYouWant', { minPrice: `${getCurrencySymbol(product.currency || 'USD')}${basePrice.toFixed(2)}` })}</span>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2  text-zinc-700 dark:text-zinc-300 text-lg">
                        {getCurrencySymbol(product.currency || 'USD')}
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        value={customPrice}
                        onChange={(e) => handlePriceChange(e.target.value)}
                        className="w-full pl-8 pr-4 py-2.5 bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl text-lg  text-zinc-900 dark:text-zinc-200 outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-200 focus:border-transparent transition-all"
                      />
                    </div>
                    {priceError && (
                      <span className=" text-red-500  flex items-center gap-1.5 mt-1.5">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        {priceError}
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="flex items-baseline gap-3.5">
                    {hasDiscount ? (
                      <>
                        <span className="text-3xl  text-emerald-600 dark:text-emerald-400">
                          {getCurrencySymbol(product.currency || 'USD')}{finalPrice.toFixed(decimals)}
                        </span>
                        <span className="text-lg text-zinc-400 line-through">
                          {getCurrencySymbol(product.currency || 'USD')}{basePrice.toFixed(decimals)}
                        </span>
                        <span className="px-2 py-0.5   bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400 rounded-md">
                          {t('savePercent', { percent: discountPercent })}
                        </span>
                      </>
                    ) : (
                      <span className="text-3xl  text-zinc-900 dark:text-zinc-200">
                        {getCurrencySymbol(product.currency || 'USD')}{basePrice.toFixed(decimals)}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Stock Limit (if any) */}
              {product.stock !== null && product.stock !== undefined && (
                <div className="flex items-center gap-2">
                  <span className="  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t('stockAvailable')}</span>
                  <span className={`px-2 py-0.5 rounded   ${product.stock > 0 ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400" : "bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400"
                    }`}>
                    {product.stock > 0 ? t('stockLeft', { count: product.stock }) : t('outOfStock')}
                  </span>
                </div>
              )}

              {/* Description */}
              <div className="space-y-2 pt-2">
                <span className="  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400  block">{t('description')}</span>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 font-light leading-relaxed whitespace-pre-line">
                  {product.description || t('noDescription')}
                </p>
              </div>
            </div>

            {/* Buy Button */}
            <div className="pt-6 border-t border-zinc-100 dark:border-zinc-900">
              <button
                onClick={handleBuyNow}
                disabled={loadingCheckout || !!priceError || (product.stock !== null && product.stock !== undefined && product.stock <= 0)}
                className="w-full flex items-center justify-center gap-2 bg-zinc-950 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 py-2.5 rounded-lg hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none shadow-lg shadow-zinc-200/50 dark:shadow-none cursor-pointer"
              >
                {loadingCheckout ? (
                  <Loader2 className="w-4.5 h-4.5 animate-spin" />
                ) : (
                  t('buyNow')
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {sessionId && (
        <CheckoutModal
          isOpen={isCheckoutOpen}
          onClose={() => {
            setIsCheckoutOpen(false);
            setSessionId(null);
          }}
          product={product}
          sessionId={sessionId}
          checkoutUrl={checkoutUrl}
          customPrice={product.payWhatYouWant ? customPrice : undefined}
          activeTheme={resolvedTheme === 'dark' ? 'dark' : 'light'}
          onSuccess={() => {
            toast.success(t('purchaseSuccess'));
            setIsCheckoutOpen(false);
            setSessionId(null);
          }}
        />
      )}
    </div>
  );
}
