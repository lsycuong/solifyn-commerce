'use client'

import { useState, useEffect } from 'react'
import { ChevronDown, ChevronUp, FileText, Key, Check, MessageSquare, Layers } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useSearchParams, useRouter, usePathname } from 'next/navigation'
import DiscountSection from "./discount-section.client"
import { useTranslations } from 'next-intl'

import type { CheckoutCollection } from "../types"

interface CollectionOrderSummaryProps {
  collection: CheckoutCollection;
  quantity: number;
  storeName: string;
  subtotal: number;
  discountData: any;
  discountAmount: number;
  finalPrice: number;
  displayCurrency?: string;
  selectedProductId?: string;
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

function getTrialEndDateString(trialDays: number) {
  const date = new Date()
  date.setDate(date.getDate() + trialDays)
  const dd = String(date.getDate()).padStart(2, '0')
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yyyy = date.getFullYear()
  return `${dd}/${mm}/${yyyy}`
}

export default function CollectionOrderSummary({
  collection,
  quantity,
  subtotal,
  discountData,
  discountAmount,
  finalPrice,
  displayCurrency,
  selectedProductId,
  sd,
  addonItemsDetails = [],
  availableAddons = [],
}: CollectionOrderSummaryProps) {
  const t = useTranslations('checkout.summary')
  const [isExpanded, setIsExpanded] = useState(true)
  const [isAddonsExpanded, setIsAddonsExpanded] = useState(true)
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const currency = displayCurrency || collection.products?.[0]?.currency || 'usd'
  const isPaymentStep = searchParams.get('step') === 'payment'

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

  const selectedProduct = collection.products?.find((product: any, idx: number) => {
    return product && (selectedProductId ? product.id === selectedProductId : idx === 0);
  }) || null;

  const handleSelectProduct = (productId: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('selectedProduct', productId)
    // Clear selected addons when switching product in collection
    params.delete('addons')
    router.push(`${pathname}?${params.toString()}`, { scroll: false })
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
      {/* Mobile Header Toggle */}
      <div
        className="lg:hidden flex items-center justify-between py-2 px-4 bg-zinc-50 border border-zinc-100 dark:border-zinc-700 rounded-lg dark:bg-[#1A1A1A] cursor-pointer transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2 text-zinc-650 dark:text-zinc-400 text-sm">
          <span className=" flex items-center gap-1">
            {isExpanded ? t('hideDetails') : t('showDetails')}
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </div>
        <div className="text-right">
          <span className="text-base font-semibold text-zinc-900 dark:text-zinc-200 tracking-tight">
            {formatAmount(currentFinalPrice, currency)}
          </span>
        </div>
      </div>

      {/* Expandable Content */}
      <div className="lg:block">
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
          <div className="p-6 lg:p-0 space-y-8 mt-2 lg:mt-0 animate-in fade-in slide-in-from-left-4 duration-1000 delay-100">
            <div className="space-y-6">
              <div>
                <h1 className="text-xl  text-zinc-900 dark:text-zinc-200 mb-2 ">
                  {collection.name}
                </h1>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 dark:text-zinc-305 bg-zinc-100 dark:bg-zinc-800/50 px-2 py-1 rounded">
                    {collection.products?.length || 0} {t('products')}
                  </span>
                  {quantity > 1 && (
                    <span className="text-xs text-zinc-400 dark:text-zinc-600 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800/50 px-2 py-1 rounded">
                      x{quantity} {t('sets')}
                    </span>
                  )}
                </div>
              </div>

              {/* Items List - Card Style */}
              <div className="space-y-4 pt-2">
                {collection.products?.filter((product: any) => product.quantity > 0).map((product: any, idx: number) => {
                  if (!product) return null;

                  const isSelected = selectedProductId ? product.id === selectedProductId : idx === 0;
                  const itemCurrency = product.currency || currency;

                  // Badge logic
                  const files = product.files || product.productFiles;
                  const hasFiles = !!(product.fileUrl || (Array.isArray(files) && files.length > 0));
                  const fileCount = Array.isArray(files) ? files.length : (product.fileUrl ? 1 : 0);
                  const hasLicense = product.hasLicenseKey;
                  const hasGithub = product.hasGithubAccess;
                  const hasDiscord = product.hasDiscordAccess;
                  const hasFramer = product.hasFramerAccess;
                  const hasAnyIncludes = hasFiles || hasLicense || hasGithub || hasDiscord || hasFramer;

                  const basePrice = Number(product.price);
                  const discount = Number(product.discount || 0);
                  const discountedPrice = basePrice * (1 - discount);

                  return (
                    <div
                      key={idx}
                      onClick={() => {
                        if (!isPaymentStep) {
                          handleSelectProduct(product.id);
                        }
                      }}
                      className={`
                        relative group transition-all duration-300 rounded-lg border
                        ${isPaymentStep ? 'cursor-default' : 'cursor-pointer hover:border-zinc-200 dark:hover:border-zinc-700'}
                        ${isSelected
                          ? 'border-blue-600 bg-blue-50/30 dark:bg-blue-900/10'
                          : 'border-zinc-350 dark:border-zinc-800'
                        }
                      `}
                    >
                      <div className="p-5 space-y-4">
                        <div className="flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            {/* Custom Radio Button */}
                            <div className={`
                              flex-shrink-0 w-4 h-4 rounded-full border-2 flex items-center justify-center transition-all duration-300
                              ${isSelected
                                ? 'border-blue-600 bg-blue-600'
                                : `border-zinc-300 dark:border-zinc-650 ${!isPaymentStep && 'group-hover:border-zinc-400'}`
                              }
                            `}>
                              {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                            <span className=" text-zinc-900 dark:text-zinc-200 truncate ">
                              {product.name}
                            </span>
                            {product.quantity > 1 && (
                              <span className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800/50 px-1.5 py-0.5 rounded flex-shrink-0">
                                x{product.quantity}
                              </span>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0">
                            <div className="flex flex-col items-end">
                              <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                                {formatAmount(discount > 0 ? discountedPrice : basePrice, itemCurrency)}
                              </span>
                              {discount > 0 && (
                                <span className="text-zinc-400 line-through">
                                  {formatAmount(basePrice, itemCurrency)}
                                </span>
                              )}
                            </div>
                            {product.pricingType && ['renewal', 'usage_based'].includes(product.pricingType.toLowerCase()) && (product.expirationDays || product.billingPeriod) && (
                              <div className="text-zinc-600 dark:text-zinc-400 text-xs mt-0.5">/ {formatBillingPeriod(product.expirationDays || product.billingPeriod || 0)}</div>
                            )}
                          </div>
                        </div>

                        {hasAnyIncludes && (
                          <>
                            <div className="h-px w-full bg-zinc-100 dark:bg-zinc-800/50" />
                            <div className="flex flex-wrap gap-2">
                              {hasFiles && (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg  text-zinc-650 dark:text-zinc-300">
                                  <FileText className="w-3.5 h-3.5 text-zinc-500" />
                                  {fileCount} {fileCount === 1 ? t('file') : t('files')}
                                </div>
                              )}
                              {hasLicense && (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg  text-zinc-650 dark:text-zinc-300">
                                  <Key className="w-3.5 h-3.5 text-zinc-500" />
                                  {t('licenseKey')}
                                </div>
                              )}
                              {hasGithub && (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg  text-zinc-650 dark:text-zinc-300">
                                  <svg className="w-3.5 h-3.5 fill-current text-zinc-500" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                                  </svg>
                                  GitHub Access
                                </div>
                              )}
                              {hasDiscord && (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg  text-zinc-650 dark:text-zinc-300">
                                  <MessageSquare className="w-3.5 h-3.5 text-zinc-500" />
                                  Discord Access
                                </div>
                              )}
                              {hasFramer && (
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg  text-zinc-650 dark:text-zinc-300">
                                  <Layers className="w-3.5 h-3.5 text-zinc-500" />
                                  Framer Template
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {/* Add-ons Section for Selected Product */}
              {availableAddons && availableAddons.length > 0 && (!isPaymentStep || hasSelectedAddons) && (
                <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden mt-3 bg-zinc-50/20 dark:bg-zinc-900/10">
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
                        <div className="border-t border-zinc-150 dark:border-zinc-800 divide-y divide-zinc-100 dark:divide-zinc-800/70">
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
                                      <span className="text-zinc-400 text-xs font-semibold">{addon.product.name?.[0]?.toUpperCase() || '+'}</span>
                                    </div>
                                  )}
                                  <div className="space-y-0.5 min-w-0">
                                    <p className="text-sm text-zinc-900 dark:text-zinc-200 truncate">{addon.product.name}</p>
                                    <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-500">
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
                                      className="w-7 h-7 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-base "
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
                                      className="w-7 h-7 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 text-zinc-650 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-base "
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
            </div>

            {/* Discount Section */}
            {sd !== '0' && searchParams.get('step') !== 'payment' && collection.businessId && (
              <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-3 mt-3">
                <DiscountSection
                  businessId={collection.businessId}
                  currentDiscount={discountData}
                />
              </div>
            )}

            {/* Summary Breakdown */}
            <div className="space-y-3.5 border-t border-zinc-200/60 dark:border-zinc-800/70 pt-3 mt-3">
              <div className="flex items-center justify-between text-zinc-650 dark:text-zinc-400 text-sm">
                <span className="">{t('subtotal')}</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                  {formatAmount(currentSubtotal, currency)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 text-sm">
                  <span className="">{t('discount')} {discountData ? `(${discountData.amount / 100}${discountData.type === 'percentage' ? '%' : ''})` : ''}</span>
                  <span className="font-semibold">- {formatAmount(discountAmount, currency)}</span>
                </div>
              )}

              <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-3 mt-3 flex items-center justify-between">
                <span className="text-zinc-900 dark:text-zinc-200  text-sm">
                  {selectedProduct?.trialPeriodDays ? t('totalAfterTrial') : t('total')}{currency.toUpperCase() !== (collection.products?.[0]?.currency || 'USD').toUpperCase() && (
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

              {selectedProduct?.trialPeriodDays ? (
                <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-3 mt-3 flex items-center justify-between">
                  <div className="space-y-0.5 text-left">
                    <p className="text-zinc-900 dark:text-zinc-200 text-sm ">
                      {t('freeTrial', { days: selectedProduct.trialPeriodDays })}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-455">
                      {t('trialEnds', { date: getTrialEndDateString(Number(selectedProduct.trialPeriodDays)) })}
                    </p>
                  </div>
                  <span className="text-zinc-900 dark:text-zinc-200 text-sm font-semibold">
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
