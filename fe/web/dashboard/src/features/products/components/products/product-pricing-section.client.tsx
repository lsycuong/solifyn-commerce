import { CreditCard, Plus, Gauge, Edit, Layers } from "lucide-react";
import { Select } from "@/components/ui/Select";
import { Section } from "./product-section-wrapper.client";
import { motion, AnimatePresence } from "framer-motion";
import { getCurrencySymbol } from "@/lib/currencies";
import { useState, useEffect } from "react";
import { MeterSelectModal } from "@/features/products/components/meters/meter-select-modal.client";
import { AddonSelectModal } from "@/features/products/components/addons/addon-select-modal.client";
import { useTranslations } from "next-intl";
import { apiFetch } from "@/lib/api";

interface PricingSectionProps {
  form: any;
  setForm: (form: any) => void;
  isOpen: boolean;
  onToggle: () => void;
  currencies: { label: string; value: string }[];
  errors: Record<string, string>;
  clearError: (field: string) => void;
  setError?: (field: string, message: string) => void;
  t: any;
  currency: string;
  mode?: "create" | "edit";
}

export function PricingSection({
  form,
  setForm,
  isOpen,
  onToggle,
  currencies,
  errors,
  clearError,
  setError,
  t,
  currency,
  mode
}: PricingSectionProps) {
  const [isMeterModalOpen, setIsMeterModalOpen] = useState(false);
  const [isAddonModalOpen, setIsAddonModalOpen] = useState(false);
  const tAddons = useTranslations('addons');
  const [addonProducts, setAddonProducts] = useState<any[]>([]);

  useEffect(() => {
    let active = true;
    const fetchAddons = async () => {
      try {
        const res = await apiFetch("/products?pricingType=addon");
        const items = res.items || res || [];
        if (active) {
          setAddonProducts(items);
        }
      } catch (error) {
        console.error("Failed to fetch addon products:", error);
      }
    };
    fetchAddons();
    return () => {
      active = false;
    };
  }, []);

  return (
    <Section
      id="pricing"
      title={t('sections.pricing')}
      description={t('sections.pricingDesc')}
      icon={<CreditCard className="w-5 h-5" />}
      isOpen={isOpen}
      onToggle={onToggle}
    >
      <div className="space-y-8">
        {/* Is Free Toggle */}
        {form.pricingType === "one_time" && (
          <div className="space-y-4 pb-4 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-zinc-950 dark:text-zinc-200 font-medium">{t('fields.isFree')}</label>
                <p className="text-zinc-650 dark:text-zinc-400 text-xs mt-1">{t('fields.isFreeDesc')}</p>
              </div>
              <div
                onClick={() => {
                  const nextIsFree = !form.isFree;
                  if (nextIsFree) {
                    setForm({
                      ...form,
                      isFree: true,
                      pricingType: "one_time",
                      price: "0",
                      discount: "0",
                    });
                    clearError('price');
                  } else {
                    setForm({
                      ...form,
                      isFree: false,
                      price: "",
                      discount: "",
                    });
                  }
                }}
                className={`w-12 h-6 rounded-full relative transition-colors cursor-pointer ${form.isFree ? "bg-zinc-900 dark:bg-zinc-200" : "bg-zinc-200 dark:bg-zinc-800"}`}
              >
                <div className={`absolute top-1 w-4 h-4 rounded-full bg-white dark:bg-zinc-900 transition-all ${form.isFree ? "left-7" : "left-1"}`} />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.pricingType')}</label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-3">
            <div
              onClick={() => {
                if (form.isFree) return;
                setForm({ ...form, pricingType: "one_time" });
              }}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-1 ${form.pricingType === "one_time"
                ? "border-zinc-900 dark:border-zinc-100 "
                : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
            >
              <div className="flex items-center justify-between">
                <span className={` ${form.pricingType === "one_time" ? "text-zinc-950 dark:text-zinc-200" : "text-zinc-600 dark:text-zinc-300"}`}>{t('fields.singlePayment')}</span>
                {form.pricingType === "one_time" && <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />}
              </div>
              <p className="text-zinc-600 dark:text-zinc-300">{t('fields.singlePaymentDesc')}</p>
            </div>
            <div
              onClick={() => {
                if (form.isFree) return;
                setForm({ ...form, pricingType: "renewal", isFree: false });
              }}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-1 ${form.pricingType === "renewal"
                ? "border-zinc-900 dark:border-zinc-100 "
                : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                } ${form.isFree ? "opacity-40 cursor-not-allowed pointer-events-none" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className={` ${form.pricingType === "renewal" ? "text-zinc-950 dark:text-zinc-200" : "text-zinc-600 dark:text-zinc-300"}`}>{t('fields.subscription')}</span>
                {form.pricingType === "renewal" && <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />}
              </div>
              <p className="text-zinc-600 dark:text-zinc-300">{t('fields.subscriptionDesc')}</p>
            </div>
            <div
              onClick={() => {
                if (form.isFree) return;
                setForm({ ...form, pricingType: "usage_based", isFree: false });
              }}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-1 ${form.pricingType === "usage_based"
                ? "border-zinc-900 dark:border-zinc-100 "
                : "border-zinc-100 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700"
                } ${form.isFree ? "opacity-40 cursor-not-allowed pointer-events-none" : ""}`}
            >
              <div className="flex items-center justify-between">
                <span className={` ${form.pricingType === "usage_based" ? "text-zinc-950 dark:text-zinc-200" : "text-zinc-600 dark:text-zinc-300"}`}>{t('pricingTypes.usage')}</span>
                {form.pricingType === "usage_based" && <div className="w-2 h-2 rounded-full bg-zinc-900 dark:bg-zinc-200" />}
              </div>
              <p className="text-zinc-600 dark:text-zinc-300">{t('pricingTypes.usageDesc')}</p>
            </div>
          </div>
        </div>

        <div className="space-y-6 pt-2">
          {(form.pricingType === "renewal" || form.pricingType === "usage_based") && (
            <motion.div
              key="subscription-fields"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="space-y-6 pt-2"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2" id="error-container-billingPeriodValue">
                  <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.billingPeriod')} <span className="text-red-500">*</span></label>
                  <div className="flex gap-2 mt-1.5">
                    <input
                      id="billing-period-value"
                      type="number"
                      min="1"
                      value={form.billingPeriodValue}
                      onChange={(e) => {
                        setForm({ ...form, billingPeriodValue: e.target.value });
                        clearError('billingPeriodValue');
                      }}
                      className={`w-full px-3 py-2.5 bg-transparent border ${errors.billingPeriodValue ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200`}
                    />
                    <div className="w-40">
                      <Select
                        value={form.billingPeriodUnit}
                        onChange={(val) => setForm({ ...form, billingPeriodUnit: val })}
                        options={[
                          { label: t('fields.days'), value: "days" },
                          { label: t('fields.weeks'), value: "weeks" },
                          { label: t('fields.months'), value: "months" },
                          { label: t('fields.years'), value: "years" }
                        ]}
                      />
                    </div>
                  </div>
                  {errors.billingPeriodValue && <p className="text-red-600 ml-1 mt-1  animate-in fade-in slide-in-from-top-1">{errors.billingPeriodValue}</p>}
                  <p className="text-zinc-600 dark:text-zinc-300 ml-1 mt-1">
                    {t('fields.billingPeriodDesc', {
                      price: `${getCurrencySymbol(form.currency)}${form.price || '0'}`,
                      value: form.billingPeriodValue,
                      unit: t(`fields.${form.billingPeriodUnit || 'months'}`)
                    })}{form.pricingType === 'usage_based' ? t('fields.meterCharges') : ''}
                  </p>
                </div>

                {(form.pricingType === "renewal" || form.pricingType === "usage_based") && (
                  <div className="space-y-2">
                    <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.trialPeriod')}</label>
                    <div className="relative mt-1.5">
                      <input
                        type="number"
                        min="0"
                        value={form.trialPeriodDays}
                        onChange={(e) => setForm({ ...form, trialPeriodDays: e.target.value })}
                        className="w-full px-3 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200"
                      />
                      <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                        <span className="text-xs text-zinc-600 dark:text-zinc-300">{t('fields.days')}</span>
                      </div>
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-300 ml-1 mt-1">{t('fields.trialPeriodDesc')}</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Price & Currency Combined */}
          <div className="space-y-2" id="error-container-price">
            <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">
              {form.pricingType === 'usage_based' ? t('fields.fixedPrice') : (form.payWhatYouWant ? t('fields.minPrice') : t('fields.price'))}
              {(form.payWhatYouWant && form.pricingType !== 'usage_based') || form.isFree ? "" : <span className="text-red-500">*</span>}
            </label>
            <div className="flex gap-2 mt-1.5">
              <div className="relative flex-1 group">
                <input
                  id="product-price"
                  type="number"
                  step="0.01"
                  min="1"
                  placeholder={form.payWhatYouWant ? "1.00" : "10.99"}
                  value={form.isFree ? "0" : form.price}
                  disabled={form.isFree}
                  onChange={(e) => {
                    if (form.isFree) return;
                    const val = e.target.value;
                    setForm({ ...form, price: val });
                    const parsed = parseFloat(val);
                    if (val !== "" && (isNaN(parsed) || parsed < 1)) {
                      if (setError) {
                        setError('price', t('errors.minPrice'));
                      }
                    } else {
                      clearError('price');
                    }
                  }}
                  className={`w-full pl-4 pr-16 py-2.5 bg-transparent border ${errors.price ? 'border-red-500' : 'border-zinc-200 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 ${form.isFree ? "opacity-50 cursor-not-allowed bg-zinc-50/50 dark:bg-zinc-900/20" : ""}`}
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-zinc-950 dark:group-focus-within:text-zinc-200 transition-colors">
                  <span className="">
                    {getCurrencySymbol(form.currency)}
                  </span>
                </div>
              </div>
              <div className="w-44">
                <Select
                  value={form.currency}
                  onChange={(val) => setForm({ ...form, currency: val })}
                  options={currencies}
                  disabled={form.isFree}
                />
              </div>
            </div>
            {errors.price && <p className="text-red-600 ml-1 mt-1  animate-in fade-in slide-in-from-top-1">{errors.price}</p>}
            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1 mt-1">
              {form.isFree ? t('fields.isFreeDesc') : (form.pricingType === 'usage_based' ? t('fields.priceDesc') : (form.payWhatYouWant ? t('fields.payWhatYouWantDesc') : t('fields.priceDesc')))}
            </p>
          </div>

          {/* Suggested Price (if Pay what you want) or Placeholder */}
          {(form.payWhatYouWant && form.pricingType !== 'usage_based') ? (
            <div className="space-y-2">
              <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.suggestedPrice')}</label>
              <div className="relative mt-1.5 group">
                <input
                  type="number"
                  step="0.01"
                  placeholder="10.99"
                  value={form.suggestedPrice}
                  onChange={(e) => setForm({ ...form, suggestedPrice: e.target.value })}
                  className="w-full pl-4 pr-16 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 "
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-zinc-950 dark:group-focus-within:text-zinc-200 transition-colors">
                  <span className="">
                    {getCurrencySymbol(form.currency)}
                  </span>
                </div>
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1 mt-1">{t('fields.suggestedPriceDesc')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.discount')}</label>
              <div className="relative group mt-1.5">
                <input
                  type="number"
                  placeholder={form.pricingType === 'usage_based' ? "0" : "10%"}
                  value={form.isFree ? "0" : form.discount}
                  onChange={(e) => setForm({ ...form, discount: e.target.value })}
                  disabled={form.isFree || (form.payWhatYouWant && form.pricingType !== 'usage_based')}
                  className={`w-full px-3 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600  ${(form.isFree || (form.payWhatYouWant && form.pricingType !== 'usage_based')) ? "opacity-50 cursor-not-allowed bg-zinc-50/50 dark:bg-zinc-900/20" : ""}`}
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <span className="text-zinc-600 dark:text-zinc-300">%</span>
                </div>
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1 mt-1">
                {form.isFree ? t('fields.discountDisabled') : (form.pricingType === 'usage_based' ? t('fields.discountDesc') : (form.payWhatYouWant ? t('fields.discountDisabled') : t('fields.discountDesc')))}
              </p>
            </div>
          )}

          {/* Discount if Pay what you want was true (moving it) */}
          {(form.payWhatYouWant && form.pricingType !== 'usage_based') && (
            <div className="space-y-2">
              <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.discount')}</label>
              <div className="relative group mt-1.5">
                <input
                  type="number"
                  placeholder="10%"
                  value={form.discount}
                  onChange={(e) => setForm({ ...form, discount: e.target.value })}
                  disabled={true}
                  className="w-full px-3 py-2.5 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600  opacity-50 cursor-not-allowed bg-zinc-50/50 dark:bg-zinc-900/20"
                />
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <span className="text-zinc-600 dark:text-zinc-300">%</span>
                </div>
              </div>
              <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 ml-1 mt-1">{t('fields.discountDisabled')}</p>
            </div>
          )}
        </div>

        {/* Associated Meters */}
        <AnimatePresence>
          {form.pricingType === "usage_based" && (
            <motion.div
              id="product-meters-container"
              tabIndex={-1}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4 outline-none"
            >
              <div className="flex items-center justify-between">
                <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{t('fields.associatedMeters')} <span className="text-red-500">*</span></label>
                <button
                  type="button"
                  onClick={() => setIsMeterModalOpen(true)}
                  className="px-2 py-1.5 rounded-md text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t('fields.selectMeter')}
                </button>
              </div>


              {form.productMeters && form.productMeters.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">
                  {form.productMeters.map((pm: any, idx: number) => (
                    <div
                      onClick={() => setIsMeterModalOpen(true)}
                      key={idx} className="cursor-pointer p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg  border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                          <Gauge className="w-4 h-4 text-zinc-400" />
                        </div>
                        <div>
                          <p className=" text-zinc-900 dark:text-zinc-200">{pm.meter?.name || t('fields.meter')}</p>
                          <p className="text-zinc-650 dark:text-zinc-400 text-xs">
                            {t('fields.meterPriceDesc', {
                              free: pm.freeThreshold,
                              symbol: getCurrencySymbol(form.currency),
                              price: Number(pm.pricePerUnit).toFixed(2),
                              units: pm.billingUnits || 1000
                            })}
                          </p>
                        </div>
                      </div>
                      <div
                        className="p-1.5 text-zinc-400 rounded-md border border-zinc-200 dark:border-zinc-700 "
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  onClick={() => setIsMeterModalOpen(true)}
                  className={`p-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-all group ${errors.productMeters
                    ? "border-red-500/50 dark:border-red-500/30"
                    : "border-zinc-100 dark:border-zinc-800/50"
                    }`}
                >
                  <div className="w-10 h-10 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center text-zinc-400 group-hover:scale-110 transition-all">
                    <Gauge className="w-5 h-5" />
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-300">{t('fields.noMetersAssociated')}</p>
                </div>
              )}
              {errors.productMeters && <p className="text-red-500 ml-1 mt-1 text-sm font-medium animate-in fade-in slide-in-from-top-1">{errors.productMeters}</p>}

            </motion.div>
          )}
        </AnimatePresence>

        {/* Associated Add-ons */}
        <AnimatePresence>
          {form.pricingType === "renewal" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <label className="text-zinc-950 dark:text-zinc-200 ml-1 ">{tAddons('associate.title')}</label>
                <button
                  type="button"
                  onClick={() => setIsAddonModalOpen(true)}
                  className="px-2 py-1.5 rounded-md text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all flex items-center gap-1.5 border border-zinc-200 dark:border-zinc-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {tAddons('associate.select')}
                </button>
              </div>

              {form.addons && form.addons.length > 0 ? (
                <div className="grid grid-cols-1 gap-3">                  {form.addons.map((addon: any, idx: number) => {
                  const matchedProd = addonProducts.find(p => p.id === addon.productId || p.whopId === addon.productId) || addon.product;
                  const displayName = matchedProd?.name || "";
                  const imageUrl = matchedProd?.imageUrl;

                  return (
                    <div
                      onClick={() => setIsAddonModalOpen(true)}
                      key={idx} className="cursor-pointer p-4 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center overflow-hidden shrink-0">
                          {imageUrl ? (
                            <img
                              src={imageUrl.startsWith("http") ? imageUrl : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}${imageUrl}`}
                              alt={displayName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Layers className="w-4 h-4 text-zinc-400" />
                          )}
                        </div>
                        <div>
                          {displayName && <p className=" text-zinc-900 dark:text-zinc-200">{displayName}</p>}
                          <p className="text-zinc-650 dark:text-zinc-400 text-xs">
                            {tAddons('associate.limitsLabel', {
                              min: addon.minQuantity,
                              max: addon.maxQuantity || tAddons('associate.unlimited')
                            })}
                            {addon.priceOverride !== null && addon.priceOverride !== undefined && ` • ` + tAddons('associate.customPriceLabel', {
                              symbol: getCurrencySymbol(form.currency),
                              price: addon.priceOverride
                            })}
                          </p>
                        </div>
                      </div>
                      <div
                        className="p-1.5 text-zinc-400  rounded-md border border-zinc-200 dark:border-zinc-700 "
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </div>
                    </div>
                  );
                })}
                </div>
              ) : (
                <div
                  onClick={() => setIsAddonModalOpen(true)}
                  className="p-8 border-2 border-dashed border-zinc-100 dark:border-zinc-800/50 rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10 transition-all group"
                >
                  <div className="w-10 h-10 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center text-zinc-400 group-hover:scale-110 transition-all">
                    <Layers className="w-5 h-5" />
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 text-sm">{tAddons('associate.noAddonsAssociated')}</p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MeterSelectModal
        isOpen={isMeterModalOpen}
        onClose={() => setIsMeterModalOpen(false)}
        productMeters={form.productMeters || []}
        onUpdate={(newMeters) => {
          setForm({ ...form, productMeters: newMeters });
          if (newMeters.length > 0) {
            clearError('productMeters');
          }
        }}
        currency={currency}
      />

      <AddonSelectModal
        isOpen={isAddonModalOpen}
        onClose={() => setIsAddonModalOpen(false)}
        addons={form.addons || []}
        onUpdate={(newAddons) => setForm({ ...form, addons: newAddons })}
        currency={currency}
        currentProductId={form.id || undefined}
      />
    </Section>
  );
}

