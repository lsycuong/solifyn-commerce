"use client";

import { useState, useEffect } from "react";
import { ExternalLink, ChevronLeft, FileText, Key, ChevronDown, Loader2, Tag, X, ChevronUp, MessageSquare, Layers } from "lucide-react";
import { SolifynCheckout } from "@solifyn/checkout/react";
import { getCurrencySymbol } from "@/lib/currencies";
import { apiFetch } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: any;
  sessionId: string;
  checkoutUrl: string;
  customPrice?: string;
  onSuccess: () => void;
  activeTheme?: 'light' | 'dark';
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

export function CheckoutModal({
  isOpen,
  onClose,
  product,
  sessionId,
  checkoutUrl,
  customPrice,
  onSuccess,
  activeTheme,
}: CheckoutModalProps) {
  const t = useTranslations('CheckoutModal');
  const currentLocale = useLocale();

  const [currentSessionId, setCurrentSessionId] = useState(sessionId);
  const [currentCheckoutUrl, setCurrentCheckoutUrl] = useState(checkoutUrl);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [isAddonsExpanded, setIsAddonsExpanded] = useState(true);
  const [prefill, setPrefill] = useState<{ email?: string; name?: string } | undefined>(undefined);

  // 2-Step flow state
  const [step, setStep] = useState<'customize' | 'payment'>('customize');

  // Layout & Collapsible summary state
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(true);

  // Guest email states for free products when guest checkout is active
  const [guestEmail, setGuestEmail] = useState("");
  const [emailError, setEmailError] = useState("");

  // Discount code states
  const [appliedDiscount, setAppliedDiscount] = useState<{
    id: string;
    code: string;
    type: string;
    amount: number;
    currency?: string;
  } | null>(null);
  const [discountCode, setDiscountCode] = useState("");
  const [discountError, setDiscountError] = useState<string | null>(null);
  const [loadingDiscount, setLoadingDiscount] = useState(false);
  const [isDiscountInputOpen, setIsDiscountInputOpen] = useState(false);

  // Local quantities state
  const [selectedAddonsQty, setSelectedAddonsQty] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    product?.addons?.forEach((addon: any) => {
      if (addon?.product?.id) {
        initial[addon.product.id] = addon.minQuantity || 0;
      }
    });
    return initial;
  });

  // Sync state if props change from parent
  useEffect(() => {
    setCurrentSessionId(sessionId);
    setCurrentCheckoutUrl(checkoutUrl);
  }, [sessionId, checkoutUrl]);

  // Fetch logged in customer profile for prefilling checkout fields
  useEffect(() => {
    if (isOpen) {
      const token = typeof window !== 'undefined' ? localStorage.getItem('customer_token') : null;
      if (token) {
        apiFetch('/auth/me')
          .then((u: any) => {
            if (u && u.email) {
              const displayName = u.firstName ? `${u.firstName} ${u.lastName || ''}`.trim() : (u.name || '');
              setPrefill({
                email: u.email,
                name: displayName || undefined
              });
            }
          })
          .catch((e) => {
            console.error("Failed to prefill checkout details:", e);
          });
      } else {
        setPrefill(undefined);
      }
      setGuestEmail("");
      setEmailError("");
    }
  }, [isOpen]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const isLive = currentCheckoutUrl
    ? !currentCheckoutUrl.includes('/test/')
    : (process.env.NODE_ENV === "production");
  const displayPrice = product.payWhatYouWant && customPrice
    ? parseFloat(customPrice)
    : (product.discount ? Number(product.price) * (1 - Number(product.discount) / 100) : Number(product.price));

  // Calculate price dynamically
  const addonTotal = Object.entries(selectedAddonsQty).reduce((acc, [id, qty]) => {
    const addon = product.addons?.find((a: any) => a.product.id === id);
    if (!addon) return acc;
    const price = addon.priceOverride !== null ? addon.priceOverride : Number(addon.product.price);
    return acc + price * qty;
  }, 0);

  const finalSubtotal = displayPrice + addonTotal;

  // Discount reduction details
  let discountAmount = 0;
  if (appliedDiscount) {
    if (appliedDiscount.type === 'percentage') {
      discountAmount = finalSubtotal * (appliedDiscount.amount / 100);
    } else {
      discountAmount = appliedDiscount.amount;
    }
  }
  const finalTotal = Math.max(0, finalSubtotal - discountAmount);

  const handleUpdateAddonQty = (addonProductId: string, newQty: number) => {
    // Update local state immediately for smooth UI response, without API call
    setSelectedAddonsQty(prev => ({
      ...prev,
      [addonProductId]: newQty
    }));
  };

  const handleApplyDiscount = async () => {
    if (!discountCode.trim() || loadingDiscount) return;
    setLoadingDiscount(true);
    setDiscountError(null);

    try {
      const res = await apiFetch(`/discounts/validate?code=${discountCode.trim()}&businessId=${product.businessId}`);

      if (res.valid && res.discount) {
        setAppliedDiscount(res.discount);
        setIsDiscountInputOpen(false);
        setDiscountCode("");
      } else {
        const msg = res.message || '';
        if (msg.toLowerCase().includes('expired')) {
          setDiscountError(t('couponExpired'));
        } else if (msg.toLowerCase().includes('limit')) {
          setDiscountError(t('couponLimit'));
        } else {
          setDiscountError(t('couponInvalid'));
        }
      }
    } catch (err: any) {
      console.error("Error validating discount:", err);
      setDiscountError(err.message || t('couponCheckError'));
    } finally {
      setLoadingDiscount(false);
    }
  };

  const handleRemoveDiscount = () => {
    setAppliedDiscount(null);
    setDiscountError(null);
  };

  const handleProceedToPayment = async () => {
    if (loadingUpdate) return;
    setLoadingUpdate(true);

    if ((product.isFree || finalTotal === 0) && !prefill?.email) {
      if (!guestEmail.trim()) {
        setEmailError(t('emailRequired'));
        setLoadingUpdate(false);
        return;
      }
      if (!guestEmail.includes('@')) {
        setEmailError(t('invalidEmail'));
        setLoadingUpdate(false);
        return;
      }
    }

    try {
      const aff = typeof window !== 'undefined' ? localStorage.getItem('solifyn_aff') || undefined : undefined;
      const customPriceVal = product.payWhatYouWant && customPrice ? parseFloat(customPrice) : undefined;

      const selectedAddonsList = Object.entries(selectedAddonsQty)
        .filter(([_, qty]) => qty > 0)
        .map(([id, qty]) => ({
          productId: id,
          quantity: qty
        }));

      const res = await apiFetch('/checkout/create', {
        method: 'POST',
        body: {
          productId: product.id,
          quantity: 1,
          customPrice: customPriceVal,
          discountCode: appliedDiscount?.code || undefined,
          customFields: {
            selectedAddons: selectedAddonsList
          },
          aff,
          customerEmail: prefill?.email || guestEmail.trim() || undefined,
        },
      });

      if (res.error) {
        console.error("Failed to create checkout session:", res.error);
      } else if (res.isFree || res.status === 'completed') {
        // Free product: backend completes immediately without a payment session
        onSuccess();
      } else if (res.session_id || res.whopSessionId) {
        setCurrentSessionId(res.session_id || res.whopSessionId);
        setCurrentCheckoutUrl(res.checkout_url || '');
        setStep('payment');
      }
    } catch (e) {
      console.error("Error creating checkout session:", e);
    } finally {
      setLoadingUpdate(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6 overflow-y-auto">
      <div className="relative w-full max-w-5xl bg-white dark:bg-[#09090b] rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden flex flex-col my-auto h-auto">

        {/* Top Bar inside layout */}
        <div className="px-6 py-3 flex items-center justify-between shrink-0 bg-white dark:bg-[#09090b] lg:bg-gradient-to-r lg:from-zinc-50/20 lg:from-50% lg:to-white lg:to-50% lg:dark:from-[#09090b] lg:dark:from-50% lg:dark:to-[#1A1A1A] lg:dark:to-50%">
          <button
            onClick={step === 'payment' ? () => setStep('customize') : onClose}
            className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" /> {t('back')}
          </button>
          {currentCheckoutUrl && (
            <a
              href={currentCheckoutUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center text-[12px] gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200   transition-all active:scale-[0.98]"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {t('checkoutPage')}
            </a>
          )}
        </div>

        {/* Modal Content - 2 Columns */}
        <div className="flex flex-col lg:flex-row flex-1 overflow-visible border-t border-zinc-100 dark:border-zinc-900">
          {/* Left Column: Product Details */}
          <div className="w-full lg:w-1/2 p-6 lg:p-8 bg-zinc-50/20 dark:bg-zinc-900/5 border-b lg:border-b-0 lg:border-e border-zinc-100 dark:border-zinc-900 space-y-6 overflow-visible">

            {/* Mobile Header Toggle - lg:hidden means shown on mobile/tablet */}
            <div
              className="lg:hidden flex items-center justify-between py-3 px-4 bg-zinc-50 border border-zinc-200 dark:border-zinc-800 rounded-xl dark:bg-[#101012] cursor-pointer transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800/50 mb-4"
              onClick={() => setIsSummaryExpanded(!isSummaryExpanded)}
            >
              <div className="flex items-center gap-2 text-zinc-605 dark:text-zinc-300 text-sm font-medium">
                <span className="flex items-center gap-1.5">
                  {isSummaryExpanded ? t('hideOrderSummary') : t('showOrderSummary')}
                  {isSummaryExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </span>
              </div>
              <div className="text-end">
                <span className="text-base font-semibold text-zinc-900 dark:text-zinc-200">
                  {getCurrencySymbol(product.currency || 'USD')}{finalTotal.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Collapsible Content wrapper */}
            <motion.div
              initial={false}
              animate={{
                height: isSummaryExpanded ? 'auto' : 0,
                opacity: isSummaryExpanded ? 1 : 0,
              }}
              transition={{
                duration: 0.35,
                ease: "easeInOut"
              }}
              className="overflow-hidden lg:!h-auto lg:!opacity-100 lg:!transform-none space-y-6"
            >

              {/* Info */}
              <div className="space-y-4">
                <span className={`
                  font-semibold
                  ${product.pricingType === 'one_time' ? 'text-blue-600 dark:text-blue-400' : ''}
                  ${product.pricingType === 'renewal' ? 'text-purple-600 dark:text-purple-400' : ''}
                  ${product.pricingType === 'usage_based' ? 'text-red-600 dark:text-red-400' : ''}
                `}>
                  {product.pricingType === 'one_time' && t('oneTime')}
                  {product.pricingType === 'renewal' && t('subscription')}
                  {product.pricingType === 'usage_based' && t('usageBased')}
                </span>
                <h4 className="mt-3 text-zinc-900 dark:text-zinc-50 leading-tight">
                  {product.name}
                </h4>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-2xl font-extrabold text-zinc-900 dark:text-zinc-100">
                    {product.isFree || finalSubtotal === 0 ? t('free') : `${getCurrencySymbol(product.currency || 'USD')}${finalSubtotal.toFixed(2)}`}
                  </span>
                  {!!product.discount && !product.payWhatYouWant && (
                    <span className="text-sm text-zinc-400 line-through">
                      {getCurrencySymbol(product.currency || 'USD')}{(Number(product.price) + addonTotal).toFixed(2)}
                    </span>
                  )}
                  {product.pricingType && ['renewal', 'usage_based'].includes(product.pricingType.toLowerCase()) && !!(product.expirationDays || product.billingPeriod) && (
                    <span className="text-zinc-500 dark:text-zinc-400 text-sm font-normal">
                      / {formatBillingPeriod(product.expirationDays || product.billingPeriod || 0)}
                    </span>
                  )}
                </div>
              </div>

              {/* Trial period if any */}
              {!!product.trialPeriodDays && (
                <div className="p-3.5 rounded-xl border border-emerald-200/50 bg-emerald-50/10 dark:border-emerald-900/30 dark:bg-emerald-950/5 space-y-1">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {t('freeTrialDays', { count: product.trialPeriodDays })}
                  </p>
                  <p className="text-[11px] text-zinc-655 dark:text-zinc-400 leading-relaxed">
                    {t('trialNotice', { date: getTrialEndDateString(Number(product.trialPeriodDays)) })}
                  </p>
                </div>
              )}

              {/* Digital Product Indicators */}
              {(() => {
                const files = product.files || product.productFiles;
                const hasFiles = !!(product.hasDigitalDelivery || product.fileUrl || (Array.isArray(files) && files.length > 0));
                const hasLicense = product.hasLicenseKey;
                const hasGithub = product.hasGithubAccess;
                const hasDiscord = product.hasDiscordAccess;
                const hasFramer = product.hasFramerAccess;

                if (!hasFiles && !hasLicense && !hasGithub && !hasDiscord && !hasFramer) return null;

                return (
                  <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 space-y-3 bg-zinc-50/10 dark:bg-zinc-900/5">
                    <h4 className="text-xs text-zinc-605 dark:text-zinc-400 font-semibold">{t('includes')}</h4>
                    <div className="flex flex-wrap gap-2">
                      {hasFiles && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-600 dark:text-zinc-300 text-sm">
                          <FileText className="w-3.5 h-3.5 text-zinc-400" />
                          {t('digitalFiles')}
                        </div>
                      )}
                      {hasLicense && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-600 dark:text-zinc-300 text-sm">
                          <Key className="w-3.5 h-3.5 text-zinc-400" />
                          {t('licenseKey')}
                        </div>
                      )}
                      {hasGithub && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-600 dark:text-zinc-300 text-sm">
                          <svg className="w-3.5 h-3.5 fill-current text-zinc-400" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                          </svg>
                          {t('githubAccess') || "GitHub Access"}
                        </div>
                      )}
                      {hasDiscord && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-600 dark:text-zinc-300 text-sm">
                          <MessageSquare className="w-3.5 h-3.5 text-zinc-400" />
                          {t('discordAccess') || "Discord Access"}
                        </div>
                      )}
                      {hasFramer && (
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md text-zinc-600 dark:text-zinc-300 text-sm">
                          <Layers className="w-3.5 h-3.5 text-zinc-400" />
                          {t('framerAccess') || "Framer Template"}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}

              {/* Description */}
              {product.description && (
                <div className="space-y-1.5 pt-4 border-t border-zinc-100 dark:border-zinc-900">
                  <span className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
                    {t('productDescription')}
                  </span>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed whitespace-pre-line">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Readonly Addons Summary in Payment step */}
              {step === 'payment' && product.addons && product.addons.length > 0 && Object.values(selectedAddonsQty).some(q => q > 0) && (
                <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl p-4 bg-zinc-50/10 dark:bg-zinc-900/5 space-y-2">
                  <h4 className="text-xs text-zinc-600 dark:text-zinc-400 font-semibold">{t('addonsTitle')}</h4>
                  <div className="divide-y divide-zinc-200/50 dark:divide-zinc-800/40">
                    {product.addons.map((addon: any, idx: number) => {
                      const qty = selectedAddonsQty[addon.product.id] || 0;
                      if (qty <= 0) return null;
                      const price = addon.priceOverride !== null ? addon.priceOverride : Number(addon.product.price);
                      return (
                        <div key={idx} className="flex justify-between items-center py-2 text-xs">
                          <span className="text-zinc-600 dark:text-zinc-400 font-medium">
                            {addon.product.name} <span className="text-zinc-400">x{qty}</span>
                          </span>
                          <span className="text-zinc-900 dark:text-zinc-200 font-medium">
                            {getCurrencySymbol(addon.product.currency || product.currency || 'USD')}{(price * qty).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Price Breakdown in Left Column (Only for payment step to keep it summary-focused, Customize step shows breakdown on the right!) */}
              {step === 'payment' && (
                <div className="space-y-3.5 border-t border-zinc-200/60 dark:border-zinc-800/70 pt-4 mt-4">
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400 text-sm">
                    <span>Subtotal</span>
                    <span className="text-zinc-900 dark:text-zinc-200 font-medium">
                      {getCurrencySymbol(product.currency || 'USD')}{finalSubtotal.toFixed(2)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 text-sm">
                      <span>
                        Discount {appliedDiscount ? `(${appliedDiscount.code})` : ''}
                      </span>
                      <span>
                        - {getCurrencySymbol(product.currency || 'USD')}{discountAmount.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-4 flex items-center justify-between font-semibold">
                    <span className="text-zinc-900 dark:text-zinc-200 text-sm">
                      Total
                    </span>
                    <div className="text-end">
                      <span className="text-base text-zinc-900 dark:text-zinc-200 font-bold">
                        {product.isFree || finalTotal === 0 ? t('free') : `${getCurrencySymbol(product.currency || 'USD')}${finalTotal.toFixed(2)}`}
                      </span>
                      {discountAmount > 0 && (
                        <p className="text-xs text-zinc-400 line-through">
                          {getCurrencySymbol(product.currency || 'USD')}{finalSubtotal.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

            </motion.div>
          </div>

          {/* Right Column: Step-based contents */}
          <div className="w-full lg:w-1/2 p-6 lg:p-8 overflow-visible bg-white dark:bg-[#1A1A1A]">
            {step === 'customize' ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">{t('customizeOrder')}</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                    {t('customizeOrderDesc')}
                  </p>
                </div>

                {/* Selected Add-ons Accordion */}
                {product.addons && product.addons.length > 0 && (
                  <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden bg-zinc-50/10 dark:bg-zinc-900/5">
                    <button
                      type="button"
                      onClick={() => setIsAddonsExpanded(!isAddonsExpanded)}
                      className="w-full flex items-center justify-between p-3.5 text-zinc-900 dark:text-zinc-200 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-900/30 transition-all font-medium"
                    >
                      <span className="flex items-center gap-2">
                        {t('addons')}
                      </span>
                      <motion.span
                        animate={{ rotate: isAddonsExpanded ? 180 : 0 }}
                        transition={{ duration: 0.25, ease: 'easeInOut' }}
                        className="flex"
                      >
                        <ChevronDown className="w-4 h-4 text-zinc-400" />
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
                          <div className="border-t border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800/70">
                            {product.addons.map((addon: any, idx: number) => {
                              const currentQty = selectedAddonsQty[addon.product.id] || 0;
                              const price = addon.priceOverride !== null ? addon.priceOverride : Number(addon.product.price);

                              return (
                                <div key={idx} className="flex items-center justify-between py-3 px-4">
                                  <div className="flex items-center gap-2.5 pe-2 min-w-0">
                                    {addon.product.imageUrl ? (
                                      <img
                                        src={addon.product.imageUrl.startsWith('http') ? addon.product.imageUrl : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}${addon.product.imageUrl}`}
                                        alt={addon.product.name}
                                        className="w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-zinc-200 dark:border-zinc-800"
                                      />
                                    ) : (
                                      <div className="w-9 h-9 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex-shrink-0 flex items-center justify-center border border-zinc-200 dark:border-zinc-800">
                                        <span className="text-zinc-400 text-xs font-semibold">{addon.product.name?.[0]?.toUpperCase() || '+'}</span>
                                      </div>
                                    )}
                                    <div className="space-y-0.5 min-w-0 text-start">
                                      <p className="text-sm text-zinc-900 dark:text-zinc-200 truncate font-medium">{addon.product.name}</p>
                                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                                        {getCurrencySymbol(addon.product.currency || product.currency || 'USD')}{price.toFixed(2)}
                                        {addon.product.pricingType === 'renewal' && ` / ${formatBillingPeriod(addon.product.billingPeriod)}`}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateAddonQty(addon.product.id, Math.max(addon.minQuantity || 0, currentQty - 1))}
                                      disabled={currentQty <= (addon.minQuantity || 0)}
                                      className="w-7 h-7 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-base font-semibold"
                                    >
                                      -
                                    </button>
                                    <span className="text-sm w-5 text-center text-zinc-900 dark:text-zinc-200 tabular-nums">{currentQty}</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const nextQty = currentQty === 0 ? Math.max(1, addon.minQuantity || 0) : currentQty + 1;
                                        const newQty = addon.maxQuantity !== null ? Math.min(addon.maxQuantity, nextQty) : nextQty;
                                        handleUpdateAddonQty(addon.product.id, newQty);
                                      }}
                                      disabled={addon.maxQuantity !== null && currentQty >= addon.maxQuantity}
                                      className="w-7 h-7 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed text-base font-semibold"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Usage Based Billing Info */}
                {product.pricingType?.toLowerCase() === 'usage_based' && (
                  <div className="space-y-3 pt-2">
                    <div className="inline-flex -ms-1 items-center gap-1.5 px-2 py-1 bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 rounded-md text-zinc-900 dark:text-zinc-200 text-xs">
                      {t('usageBasedBilling')}
                    </div>
                    {product.productMeters && product.productMeters.length > 0 && (
                      <div className="space-y-2.5">
                        {product.productMeters.map((pm: any, idx: number) => (
                          <div key={idx} className="flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <span className="text-zinc-600 dark:text-zinc-300 text-xs">{pm.meter?.name || 'Usage'}</span>
                              <span className="text-zinc-600 dark:text-zinc-300 text-xs">
                                {getCurrencySymbol(product.currency || 'USD')}{t('perUnit', { price: Number(pm.pricePerUnit).toFixed(2) })}
                              </span>
                            </div>
                            {pm.freeThreshold > 0 && (
                              <p className="text-zinc-600 dark:text-zinc-300 text-xs">{t('firstUnitsFree', { count: pm.freeThreshold })}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Discount Code Section */}
                {product.businessId && (
                  <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-4">
                    <AnimatePresence mode="wait">
                      {appliedDiscount ? (
                        <motion.div
                          key="applied"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="flex items-center justify-between p-3 bg-emerald-50/50 dark:bg-emerald-500/5 border border-emerald-100/80 dark:border-emerald-500/20 rounded-xl"
                        >
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-100 dark:bg-emerald-500/20 rounded-lg">
                              <Tag className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400 leading-none mb-1">
                                {appliedDiscount.code}
                              </span>
                              <span className="text-xs text-emerald-600/60 dark:text-emerald-400/50">
                                {t('couponApplied')}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleRemoveDiscount}
                            className="p-1.5 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 rounded-lg transition-all text-emerald-600 dark:text-emerald-400 active:scale-90"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </motion.div>
                      ) : !isDiscountInputOpen ? (
                        <div
                          key="trigger"
                          className="flex items-center justify-between py-1 group"
                        >
                          <div className="flex flex-col">
                            <span className="text-sm font-medium text-zinc-900 dark:text-zinc-200">{t('discountCode')}</span>
                            <span className="text-xs text-zinc-500 dark:text-zinc-400">{t('discountCodeDesc')}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => setIsDiscountInputOpen(true)}
                            className="px-3 py-1.5 text-xs font-medium border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-900 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all active:scale-[0.97]"
                          >
                            {t('enterCode')}
                          </button>
                        </div>
                      ) : (
                        <div
                          key="input"
                          className="py-1"
                        >
                          <div className="relative group">
                            <div className="relative flex items-center border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden transition-all duration-300 py-1 px-1.5 bg-white dark:bg-zinc-950 focus-within:border-zinc-400 dark:focus-within:border-zinc-700">
                              <div className="ps-3 flex items-center text-zinc-400 group-focus-within:text-zinc-600 dark:group-focus-within:text-zinc-300 transition-colors">
                                <Tag className="w-4 h-4" />
                              </div>

                              <input
                                type="text"
                                placeholder={t('enterCodePlaceholder')}
                                className="flex-1 px-3 py-2 bg-transparent text-sm focus:outline-none placeholder:text-zinc-400 text-zinc-950 dark:text-zinc-100 uppercase"
                                value={discountCode}
                                onChange={(e) => setDiscountCode(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleApplyDiscount()}
                                autoFocus
                                disabled={loadingDiscount}
                              />

                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => { setIsDiscountInputOpen(false); setDiscountError(null); }}
                                  disabled={loadingDiscount}
                                  className="p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-all disabled:opacity-50"
                                  title={t('cancel')}
                                >
                                  <X className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={handleApplyDiscount}
                                  disabled={loadingDiscount || !discountCode.trim()}
                                  className="px-3 py-1.5 text-xs font-semibold border-s border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-zinc-200 hover:text-zinc-600 dark:hover:text-zinc-400 disabled:cursor-not-allowed transition-all flex items-center gap-1.5 disabled:opacity-50"
                                >
                                  {loadingDiscount ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : t('apply')}
                                </button>
                              </div>
                            </div>

                            {discountError && (
                              <motion.div
                                initial={{ opacity: 0, x: -4 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="flex items-center gap-1.5 mt-2 ms-1"
                              >
                                <div className="w-1 h-1 rounded-full bg-red-500" />
                                <p className="text-xs text-red-500 tracking-tight font-medium">
                                  {discountError}
                                </p>
                              </motion.div>
                            )}
                          </div>
                        </div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Guest Email Field (for guest users on free products) */}
                {(!prefill?.email) && (product.isFree || finalTotal === 0) && (
                  <div className="space-y-2 border-t border-zinc-200/60 dark:border-zinc-800/70 pt-4">
                    <label className="text-zinc-650 dark:text-zinc-300 text-sm font-medium">
                      {t('emailAddress')}
                    </label>
                    <input
                      type="email"
                      placeholder="email@example.com"
                      className="w-full px-4 py-2 mt-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg text-zinc-900 dark:text-zinc-200 focus:ring-1 focus:ring-black dark:focus:ring-white outline-none transition-all placeholder:text-zinc-500 dark:placeholder:text-zinc-600 text-sm"
                      value={guestEmail}
                      onChange={(e) => {
                        setGuestEmail(e.target.value);
                        setEmailError("");
                      }}
                      required
                    />
                    {emailError && (
                      <p className="text-xs text-red-500 mt-1">{emailError}</p>
                    )}
                  </div>
                )}

                {/* Summary Breakdown */}
                <div className="space-y-3.5 border-t border-zinc-200/60 dark:border-zinc-800/70 pt-4 mt-4">
                  <div className="flex items-center justify-between text-zinc-600 dark:text-zinc-400 text-sm">
                    <span>{t('subtotal')}</span>
                    <span className="text-zinc-900 dark:text-zinc-200 font-medium">
                      {getCurrencySymbol(product.currency || 'USD')}{finalSubtotal.toFixed(2)}
                    </span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 text-sm">
                      <span>
                        {t('discount')} {appliedDiscount ? `(${appliedDiscount.code})` : ''}
                      </span>
                      <span>
                        - {getCurrencySymbol(product.currency || 'USD')}{discountAmount.toFixed(2)}
                      </span>
                    </div>
                  )}

                  <div className="border-t border-zinc-200/60 dark:border-zinc-800/70 pt-4 flex items-center justify-between font-semibold">
                    <span className="text-zinc-900 dark:text-zinc-200 text-sm">
                      {t('total')}
                    </span>
                    <div className="text-end">
                      <span className="text-base text-zinc-900 dark:text-zinc-200 font-bold">
                        {product.isFree || finalTotal === 0 ? t('free') : `${getCurrencySymbol(product.currency || 'USD')}${finalTotal.toFixed(2)}`}
                      </span>
                      {discountAmount > 0 && (
                        <p className="text-xs text-zinc-400 line-through">
                          {getCurrencySymbol(product.currency || 'USD')}{finalSubtotal.toFixed(2)}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Proceed Button */}
                <button
                  onClick={handleProceedToPayment}
                  disabled={loadingUpdate}
                  className="w-full mt-6 py-2.5 px-4 bg-zinc-900 hover:bg-zinc-850 text-white dark:bg-zinc-100 dark:hover:bg-zinc-200 dark:text-zinc-950 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-sm "
                >
                  {loadingUpdate ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t('processing')}
                    </>
                  ) : (
                    product.isFree || finalTotal === 0 ? t('getFree') : t('proceedToPayment')
                  )}
                </button>
              </div>
            ) : (
              <SolifynCheckout
                key={`${activeTheme}_${currentSessionId}`}
                sessionId={currentSessionId}
                theme={activeTheme}
                environment={isLive ? "production" : "sandbox"}
                embedBaseUrl={process.env.NEXT_PUBLIC_SOLIFYN_EMBED_URL || 'https://app.solifyn.com'}
                returnUrl={typeof window !== "undefined" ? window.location.origin : "/"}
                onComplete={onSuccess}
                prefill={prefill}
                locale={currentLocale}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
