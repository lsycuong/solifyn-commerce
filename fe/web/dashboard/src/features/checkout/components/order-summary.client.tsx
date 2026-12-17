'use client'

import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, FileText, Key, MessageSquare, Layers } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import DiscountSection from "./discount-section.client"
import { getCurrencySymbol } from "@/lib/currencies"
import { useTranslations } from 'next-intl'

import type { CheckoutProduct } from "../types"

interface OrderSummaryProps {
  product: CheckoutProduct;
  quantity: number;
  storeName: string;
  unitPrice: number;
  subtotal: number;
  discountData: any;
  discountAmount: number;
  finalPrice: number;
  displayCurrency?: string;
  sd: string;
  addonItemsDetails?: any[];
  availableAddons?: any[];
}

function formatAmount(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amount)
  } catch {
    return `${currency.toUpperCase()} ${amount.toLocaleString('en-US')}`
  }
}

function getTrialEndDateString(trialDays: number) {
  const date = new Date()
  date.setDate(date.getDate() + trialDays)
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yyyy = date.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

function formatBillingPeriod(days: number | null) {
  if (!days) return '';
  if (days % 365 === 0) {
    const years = days / 365;
    return `${years} Year${years > 1 ? 's' : ''}`;
  }
  if (days % 30 === 0) {
    const months = days / 30;
    return `${months} Month${months > 1 ? 's' : ''}`;
  }
  if (days % 7 === 0) {
    const weeks = days / 7;
    return `${weeks} Week${weeks > 1 ? 's' : ''}`;
  }
  return `${days} Day${days > 1 ? 's' : ''}`;
}

export default function OrderSummary({
  product,
  quantity,
  unitPrice,
  subtotal,
  discountData,
  discountAmount,
  finalPrice,
  displayCurrency,
  sd,
  addonItemsDetails = [],
  availableAddons = [],
}: OrderSummaryProps) {
  const t = useTranslations('checkout.summary')
  const [isExpanded, setIsExpanded] = useState(true)
  const [isAddonsExpanded, setIsAddonsExpanded] = useState(true)
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const step = searchParams.get('step')
  const currency = displayCurrency || product?.currency || 'usd'
  const isPaymentStep = step === 'payment'

  const [prevUnitPrice, setPrevUnitPrice] = useState(unitPrice);
  const [customPrice, setCustomPrice] = useState<string>(unitPrice.toString());

  if (unitPrice !== prevUnitPrice) {
    setPrevUnitPrice(unitPrice);
    setCustomPrice(unitPrice.toString());
  }

  // Local states to avoid Server Component re-fetch on every click
  const [selectedAddonsQty, setSelectedAddonsQty] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    addonItemsDetails?.forEach(detail => {
      initial[detail.product.id] = detail.quantity;
    });
    return initial;
  });

  const hasSelectedAddons = availableAddons.some(addon => (selectedAddonsQty[addon.product.id] || 0) > 0)

  const [currentSubtotal, setCurrentSubtotal] = useState(subtotal);
  const [currentFinalPrice, setCurrentFinalPrice] = useState(finalPrice);

  const [prevAddonItemsDetails, setPrevAddonItemsDetails] = useState(addonItemsDetails);
  const [prevSubtotal, setPrevSubtotal] = useState(subtotal);
  const [prevFinalPrice, setPrevFinalPrice] = useState(finalPrice);

  if (
    addonItemsDetails !== prevAddonItemsDetails ||
    subtotal !== prevSubtotal ||
    finalPrice !== prevFinalPrice
  ) {
    setPrevAddonItemsDetails(addonItemsDetails);
    setPrevSubtotal(subtotal);
    setPrevFinalPrice(finalPrice);

    const initial: Record<string, number> = {};
    addonItemsDetails?.forEach(detail => {
      initial[detail.product.id] = detail.quantity;
    });
    setSelectedAddonsQty(initial);
    setCurrentSubtotal(subtotal);
    setCurrentFinalPrice(finalPrice);
  }

  const handlePriceSubmit = () => {
    const price = parseFloat(customPrice)
    if (isNaN(price) || price < Number(product.price)) {
      setCustomPrice(unitPrice.toString())
      return
    }

    const params = new URLSearchParams(searchParams.toString())
    params.set('price', price.toString())
    router.push(`${pathname}?${params.toString()}`)
  }

  const handleUpdateAddonQty = (addonProductId: string, newQty: number) => {
    // 1. Calculate price diff to update states locally
    const addon = availableAddons.find(a => a.product.id === addonProductId);
    if (addon) {
      const currentQty = selectedAddonsQty[addonProductId] || 0;
      const price = addon.priceOverride !== null ? addon.priceOverride : Number(addon.product.price);
      const diff = (newQty - currentQty) * price;

      setSelectedAddonsQty(prev => ({
        ...prev,
        [addonProductId]: newQty
      }));
      setCurrentSubtotal(prev => prev + diff);
      setCurrentFinalPrice(prev => prev + diff);
    }

    // 2. Shallow update URL so CheckoutButton can read the latest addons without triggering Next.js SSR fetch
    const params = new URLSearchParams(window.location.search);
    const addonsParam = params.get('addons') || '';
    const addonPairs = addonsParam ? addonsParam.split(',') : [];
    const newPairs: string[] = [];
    let found = false;
    for (const pair of addonPairs) {
      const [id, qtyStr] = pair.split(':');
      if (id === addonProductId) {
        if (newQty > 0) {
          newPairs.push(`${id}:${newQty}`);
        }
        found = true;
      } else {
        newPairs.push(pair);
      }
    }
    if (!found && newQty > 0) {
      newPairs.push(`${addonProductId}:${newQty}`);
    }
    if (newPairs.length > 0) {
      params.set('addons', newPairs.join(','));
    } else {
      params.delete('addons');
    }

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState({ ...window.history.state, as: newUrl, url: newUrl }, '', newUrl);
  };

  return (
    <div className="w-full lg:border-none overflow-hidden lg:mb-0">
      {/* Mobile Header Toggle - lg:hidden means shown on mobile/tablet */}
      <div
        className="lg:hidden flex items-center justify-between py-2 px-4 bg-zinc-50 border border-zinc-100 dark:border-zinc-700 rounded-lg dark:bg-[#1A1A1A] cursor-pointer transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
          <span className=" flex items-center gap-1">
            {isExpanded ? t('hideDetails') : t('showDetails')}
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
        <div className="text-right">
          <span className="text-base  text-zinc-900 dark:text-zinc-200 tracking-tight">
            {formatAmount(currentFinalPrice, currency)}
          </span>
        </div>
      </div>

      {/* Expandable Content */}
      <div className="lg:block ">
        <motion.div
          initial={false}
          animate={{
            height: isExpanded ? 'auto' : 0,
            opacity: isExpanded ? 1 : 0,
            y: isExpanded ? 0 : 10
          }}
          transition={{
            duration: 0.5,
            ease: "easeInOut"
          }}
          className="overflow-hidden lg:!h-auto lg:!opacity-100 lg:!transform-none"
        >
          <div className="py-4 lg:p-0 space-y-5 mt-2 lg:mt-0 animate-in fade-in slide-in-from-left-4 duration-1000 delay-100">
            {/* Top Product Box */}
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <p className=" text-zinc-600 dark:text-zinc-300 text-lg">
                  {product.name}
                </p>
                {quantity > 1 && (
                  <span className="text-xs text-zinc-400 dark:text-zinc-650 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800/50 px-1.5 py-0.5 rounded">
                    x{quantity}
                  </span>
                )}
              </div>
              <div className="space-y-1">
                {(product.discount || 0) > 0 && (
                  <p className=" text-zinc-400 line-through">
                    {formatAmount(Number(product.price), product?.currency || currency)}
                  </p>
                )}
                <h1 className="text-xl text-zinc-900 dark:text-zinc-200 font-semibold flex items-baseline gap-1.5 tracking-tight">
                  {formatAmount(
                    (product.discount || 0) > 0 && !product.payWhatYouWant
                      ? unitPrice * (1 - (product.discount || 0) / 100)
                      : unitPrice,
                    currency
                  )}
                  {product.pricingType && ['renewal', 'usage_based'].includes(product.pricingType.toLowerCase()) && (product.expirationDays || product.billingPeriod) && (
                    <><span className="text-zinc-500 dark:text-zinc-400 text-normal">/{' '}</span> <span className="text-zinc-500 dark:text-zinc-400 text-sm text-normal">
                      {formatBillingPeriod(product.expirationDays || product.billingPeriod || 0)}
                    </span></>
                  )}
                </h1>
              </div>

              {/* Selected Add-ons Accordion */}
              {availableAddons && availableAddons.length > 0 && (!isPaymentStep || hasSelectedAddons) && (
                <div className="border border-zinc-200 dark:border-zinc-700 rounded-xl overflow-hidden mt-3">
                  <button
                    type="button"
                    onClick={() => setIsAddonsExpanded(!isAddonsExpanded)}
                    className="w-full flex items-center justify-between p-3.5 text-zinc-900 dark:text-zinc-200 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-all"
                  >
                    <span>Selected Add-ons:</span>
                    <motion.span
                      animate={{ rotate: isAddonsExpanded ? 180 : 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="flex"
                    >
                      <ChevronDown className="w-4 h-4 text-zinc-500" />
                    </motion.span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isAddonsExpanded && (
                      <motion.div
                        key="addon-body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.4, 0, 0.2, 1] }}
                        style={{ overflow: 'hidden' }}
                      >
                        <div className="border-t border-zinc-200 dark:border-zinc-700 divide-y divide-zinc-100 dark:divide-zinc-800">
                          {availableAddons.map((addon, idx) => {
                            const currentQty = selectedAddonsQty[addon.product.id] || 0;
                            if (isPaymentStep && currentQty === 0) return null;
                            const price = addon.priceOverride !== null ? addon.priceOverride : Number(addon.product.price);

                            return (
                              <div key={idx} className="flex items-center justify-between py-3 px-4">
                                <div className="flex items-center gap-2.5 pr-2 min-w-0">
                                  {addon.product.imageUrl ? (
                                    <img
                                      src={addon.product.imageUrl.startsWith('http') ? addon.product.imageUrl : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${addon.product.imageUrl}`}
                                      alt={addon.product.name}
                                      className="w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-zinc-100 dark:border-zinc-800"
                                    />
                                  ) : (
                                    <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex-shrink-0 flex items-center justify-center border border-zinc-200 dark:border-zinc-700">
                                      <span className="text-zinc-400">{addon.product.name?.[0]?.toUpperCase() || '+'}</span>
                                    </div>
                                  )}
                                  <div className="space-y-0.5 min-w-0">
                                    <p className="text-sm text-zinc-900 dark:text-zinc-200 truncate">{addon.product.name}</p>
                                    <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-455">
                                      {formatAmount(price, addon.product.currency || currency)}
                                      {addon.product.pricingType === 'renewal' && ` / ${formatBillingPeriod(addon.product.billingPeriod)}`}
                                    </p>
                                  </div>
                                </div>

                                {isPaymentStep ? (
                                  <span className="text-sm text-zinc-600 dark:text-zinc-400 font-medium px-2.5 py-1 bg-zinc-100 dark:bg-zinc-800/50 rounded-lg border border-zinc-200/50 dark:border-zinc-800/50 ">
                                    x{currentQty}
                                  </span>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const newQty = Math.max(addon.minQuantity, currentQty - 1);
                                        handleUpdateAddonQty(addon.product.id, newQty);
                                      }}
                                      disabled={currentQty <= addon.minQuantity}
                                      className="w-7 h-7 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-base "
                                    >
                                      -
                                    </button>
                                    <span className="text-sm w-5 text-center text-zinc-900 dark:text-zinc-200 tabular-nums">{currentQty}</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextQty = currentQty === 0 ? Math.max(1, addon.minQuantity) : currentQty + 1;
                                        const newQty = addon.maxQuantity !== null ? Math.min(addon.maxQuantity, nextQty) : nextQty;
                                        handleUpdateAddonQty(addon.product.id, newQty);
                                      }}
                                      disabled={addon.maxQuantity !== null && currentQty >= addon.maxQuantity}
                                      className="w-7 h-7 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 text-zinc-650 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-base "
                                    >
                                      +
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Digital Product Indicators (Includes Box) */}
              {(() => {
                const files = product.files || product.productFiles;
                const hasFiles = !!(product.fileUrl || (Array.isArray(files) && files.length > 0));
                const hasLicense = product.hasLicenseKey;
                const hasGithub = product.hasGithubAccess;
                const hasDiscord = product.hasDiscordAccess;
                const hasFramer = product.hasFramerAccess;

                if (!hasFiles && !hasLicense && !hasGithub && !hasDiscord && !hasFramer) return null;

                return (
                  <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-3 bg-zinc-50/10 dark:bg-zinc-900/5 mt-3">
                    <h4 className="text-xs  text-zinc-600 dark:text-zinc-400 dark:text-zinc-455 ">Includes</h4>
                    <div className="flex flex-wrap gap-2">
                      {hasFiles && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-650 dark:text-zinc-300  text-sm">
                          <FileText className="w-3.5 h-3.5 text-zinc-500" />
                          Digital Files
                        </div>
                      )}
                      {hasLicense && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-650 dark:text-zinc-300  text-sm">
                          <Key className="w-3.5 h-3.5 text-zinc-500" />
                          License Key
                        </div>
                      )}
                      {hasGithub && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-650 dark:text-zinc-300  text-sm">
                          <svg className="w-3.5 h-3.5 fill-current text-zinc-500" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                          </svg>
                          GitHub Access
                        </div>
                      )}
                      {hasDiscord && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-650 dark:text-zinc-300  text-sm">
                          <MessageSquare className="w-3.5 h-3.5 text-zinc-500" />
                          Discord Access
                        </div>
                      )}
                      {hasFramer && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-650 dark:text-zinc-300  text-sm">
                          <Layers className="w-3.5 h-3.5 text-zinc-500" />
                          Framer Template
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Usage Based Billing Info */}
              {product.pricingType?.toLowerCase() === 'usage_based' && (
                <div className="space-y-3 pt-2">
                  <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-md text-zinc-900 dark:text-zinc-200">
                    {t('usageBased')}
                  </div>
                  {product.productMeters && product.productMeters.length > 0 && (
                    <div className="space-y-2.5">
                      {product.productMeters.map((pm: any, idx: number) => (
                        <div key={idx} className="flex flex-col gap-1">
                          <div className="flex items-center justify-between">
                            <span className="text-xs  text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">{pm.meter?.name || t('usage')}</span>
                            <span className="text-xs  text-zinc-900 dark:text-zinc-200">
                              {formatAmount(Number(pm.pricePerUnit), product.currency || 'usd')} / {t('unit')}
                            </span>
                          </div>
                          {pm.freeThreshold > 0 && (
                            <p className="text-zinc-400 italic">{t('freeThreshold', { freeThreshold: pm.freeThreshold })}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 leading-relaxed">
                    {t('usageBasedDesc')}
                  </p>
                </div>
              )}

              {/* Pay What You Want Section */}
              {product.payWhatYouWant && (
                <div className="space-y-2 pt-2 animate-in fade-in slide-in-from-top-2 duration-500">
                  <label className="text-xs  text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
                    {t('setPrice', { minPrice: formatAmount(Number(product.price), product.currency) })}
                  </label>
                  <div className="flex items-center gap-2 p-1 border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950 focus-within:ring-2 focus-within:ring-zinc-900/5 transition-all">
                    <div className="flex items-center flex-1 px-3">
                      <span className="text-zinc-400  mr-2">{getCurrencySymbol(product?.currency || 'USD')}</span>
                      <input
                        type="number"
                        step="0.01"
                        value={customPrice}
                        onChange={(e) => setCustomPrice(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handlePriceSubmit()}
                        className="w-full bg-transparent border-none outline-none text-zinc-900 dark:text-zinc-200 "
                        placeholder="0"
                      />
                    </div>
                    <button
                      onClick={handlePriceSubmit}
                      className="px-4 py-1.5 text-xs  text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-50 dark:bg-zinc-900 rounded-lg transition-colors border border-zinc-100 dark:border-zinc-800"
                    >
                      {t('edit')}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Discount Section */}
            {sd !== '0' && step !== 'payment' && product.businessId && (
              <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-3 mt-3">
                <DiscountSection
                  businessId={product.businessId}
                  currentDiscount={discountData}
                />
              </div>
            )}

            {/* Summary Breakdown */}
            <div className="space-y-3.5 border-t border-zinc-200/60 dark:border-zinc-800/70 pt-3 mt-3">
              <div className="flex items-center justify-between text-zinc-650 dark:text-zinc-400 text-sm">
                <span className="">{t('subtotal')}</span>
                <span className="text-zinc-900 dark:text-zinc-200">
                  {formatAmount(currentSubtotal, currency)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 text-sm">
                  <span className="">{t('discount')} {discountData ? `(${discountData.amount / 100}${discountData.type === 'percentage' ? '%' : ''})` : ''}</span>
                  <span className="">- {formatAmount(discountAmount, currency)}</span>
                </div>
              )}

              <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-3 mt-3 flex items-center justify-between">
                <span className="text-zinc-900 dark:text-zinc-200  text-sm">
                  {product.trialPeriodDays ? t('totalAfterTrial') : t('total')}{currency.toUpperCase() !== (product?.currency || 'USD').toUpperCase() && (
                    <span className="ml-1.5 text-xs text-zinc-500">
                      ({currency.toUpperCase()})
                    </span>
                  )}
                </span>
                <div className="text-right">
                  <span className="text-base font-semibold text-zinc-900 dark:text-zinc-200">
                    {formatAmount(currentFinalPrice, currency)}
                  </span>
                  {discountAmount > 0 && (
                    <p className="text-xs text-zinc-400 line-through decoration-zinc-400/50">
                      {formatAmount(currentSubtotal, currency)}
                    </p>
                  )}
                </div>
              </div>

              {product.trialPeriodDays ? (
                <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-3 mt-3 flex items-center justify-between">
                  <div className="space-y-0.5 text-left">
                    <p className="text-zinc-900 dark:text-zinc-200 text-sm ">
                      {t('freeTrial', { days: product.trialPeriodDays })}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-455">
                      {t('trialEnds', { date: getTrialEndDateString(Number(product.trialPeriodDays)) })}
                    </p>
                  </div>
                  <span className="text-zinc-900 dark:text-zinc-200 text-sm ">
                    {formatAmount(0, currency)}
                  </span>
                </div>
              ) : null}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
