"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import {
  ArrowLeft, Tag, Info,
  HelpCircle, Loader2, Calendar, Package,
  Percent, DollarSign, Users, RefreshCw
} from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Select } from "@/components/ui/Select";
import { useQueryClient } from "@tanstack/react-query";
import { getCurrencyDivisor } from "@/lib/currencies";

interface DiscountFormProps {
  initialData?: any;
  isEdit?: boolean;
}

export default function DiscountForm({ initialData, isEdit }: DiscountFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations('Discounts');
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);

  const [form, setForm] = useState({
    name: initialData?.name || "",
    code: initialData?.code || "",
    type: initialData?.type || "percentage",
    amount: initialData?.amount
      ? (initialData.type === 'percentage'
        ? (initialData.amount / 100).toString()
        : (initialData.amount / getCurrencyDivisor(initialData.currency || 'USD')).toString()
      )
      : "",
    usage_limit: initialData?.usage_limit ? initialData.usage_limit.toString() : "",
    expires_at: initialData?.expires_at ? initialData.expires_at.split('T')[0] : "",
    subscription_cycles: initialData?.subscription_cycles ? initialData.subscription_cycles.toString() : "",
    restricted_to: initialData?.restricted_to || [],
    preserve_on_plan_change: initialData?.preserve_on_plan_change ?? false,
    metadata: initialData?.metadata || {},
  });

  // UI Toggles
  const [hasUsageLimit, setHasUsageLimit] = useState(!!initialData?.usage_limit);
  const [hasExpiryDate, setHasExpiryDate] = useState(!!initialData?.expires_at);
  const [hasProductRestrictions, setHasProductRestrictions] = useState((initialData?.restricted_to || []).length > 0);
  const [hasSubscriptionCycles, setHasSubscriptionCycles] = useState(!!initialData?.subscription_cycles);

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await apiFetch("/products");
        setProducts(response || []);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      }
    };
    fetchProducts();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Validation
    const newErrors: Record<string, string> = {};
    if (!form.amount) {
      newErrors.amount = t('errors.amountRequired');
    } else {
      const amt = parseFloat(form.amount);
      if (amt < 0) {
        newErrors.amount = t('errors.amountMin');
      } else if (form.type === 'percentage' && amt > 100) {
        newErrors.amount = t('errors.percentageMax');
      }
    }
    if (form.code && form.code.length < 3) newErrors.code = t('errors.codeMin');

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    setErrors({});

    try {
      const payload = {
        ...form,
        amount: form.amount,
        usage_limit: hasUsageLimit && form.usage_limit ? parseInt(form.usage_limit) : null,
        subscription_cycles: hasSubscriptionCycles && form.subscription_cycles ? parseInt(form.subscription_cycles) : null,
        expires_at: hasExpiryDate && form.expires_at ? new Date(form.expires_at).toISOString() : null,
        restricted_to: hasProductRestrictions ? form.restricted_to : [],
        code: form.code || undefined,
      };

      if (isEdit) {
        await apiFetch(`/discounts/${initialData.discount_id}`, {
          method: "PATCH",
          body: payload
        });
      } else {
        await apiFetch("/discounts", {
          method: "POST",
          body: payload
        });
      }
      queryClient.invalidateQueries({ queryKey: ['sales', 'discounts'] });
      router.refresh();
      router.push("/sales/discounts");
    } catch (error: any) {
      console.error(error);
      setErrors({ global: error.message || t('errors.global') });
    } finally {
      setLoading(false);
    }
  };

  const generateRandomCode = () => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let result = "";
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setForm(prev => ({ ...prev, code: result }));
  };

  const toggleProductRestriction = (productId: string) => {
    setForm(prev => {
      const current = prev.restricted_to || [];
      const index = current.indexOf(productId);
      if (index > -1) {
        return { ...prev, restricted_to: current.filter((id: string) => id !== productId) };
      } else {
        return { ...prev, restricted_to: [...current, productId] };
      }
    });
  };

  const ToggleItem = ({
    label,
    description,
    enabled,
    onChange,
    icon: Icon,
    children
  }: {
    label: string,
    description?: string,
    enabled: boolean,
    onChange: (val: boolean) => void,
    icon: any,
    children?: React.ReactNode
  }) => (
    <div className="space-y-4">
      <div
        onClick={() => onChange(!enabled)}
        className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${enabled
          ? "bg-transparent dark:bg-zinc-200/5 border-zinc-950 dark:border-white"
          : "bg-transparent border-zinc-300 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-white/10"
          }`}
      >
        <div className="flex items-center gap-4">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${enabled ? "bg-[#111] dark:bg-zinc-200 text-zinc-200 dark:text-black" : "bg-zinc-100 dark:bg-zinc-800 text-zinc-400"}`}>
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-zinc-950 dark:text-zinc-200 mb-0.5">{label}</h4>
            {description && <p className="text-zinc-600 dark:text-zinc-300 tracking-tighter">{description}</p>}
          </div>
        </div>
        <div className={`w-10 h-5 rounded-full relative transition-colors ${enabled ? "bg-[#111] dark:bg-zinc-200" : "bg-zinc-200 dark:bg-zinc-800"}`}>
          <div className={`absolute top-1 w-3 h-3 rounded-full bg-white dark:bg-black transition-all ${enabled ? "left-6" : "left-1"}`} />
        </div>
      </div>
      <AnimatePresence>
        {enabled && children && (
          <motion.div
            initial={{ height: 0, opacity: 0, overflow: 'hidden' }}
            animate={{ height: 'auto', opacity: 1, transitionEnd: { overflow: 'visible' } }}
            exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
          >
            <div className="p-4 mt-2 space-y-4 rounded-xl border border-zinc-200 dark:border-zinc-800/50 bg-zinc-50/50 dark:bg-zinc-900/50">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  return (
    <div className="max-w-8xl mx-auto pb-32 pt-6 ">
      {/* Header */}
      <div className="flex items-center justify-between mb-10">
        <div className="flex items-center gap-3">
          <Link
            href="/sales/discounts"
            className="w-10 h-10 rounded-lg bg-white dark:bg-[#111] border border-zinc-300 dark:border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-all "
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="space-y-1">
            <h1 className="text-xl text-zinc-950 dark:text-zinc-200 tracking-tighter">
              {isEdit ? t('title.edit') : t('title.create')}
            </h1>
            <p className="text-zinc-600 dark:text-zinc-300 ">
              {isEdit ? t('title.editDesc') : t('title.listDesc')}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <a href="#" className="hidden sm:flex items-center gap-2 text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-200 transition-colors">
            <HelpCircle className="w-4 h-4" />
            {t('actions.documentation')}
          </a>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-3 py-2 bg-[#111]  dark:bg-zinc-200 hover:bg-zinc-800 dark:hover:bg-zinc-300 text-zinc-200 dark:text-black rounded-lg transition-all active:scale-95 shadow-xl shadow-zinc-500/10 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? t('actions.processing') : (isEdit ? t('actions.save') : t('actions.create'))}
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-10">
        {/* Section: Details */}
        <section className="bg-white dark:bg-[#111] border border-zinc-300 dark:border-zinc-800 rounded-xl">
          <div className="px-8 py-6 border-b border-zinc-300 dark:border-zinc-800/50 flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-zinc-950 dark:text-zinc-200 ">{t('sections.details')}</h2>
              <p className="text-zinc-600 dark:text-zinc-300 ">{t('sections.detailsDesc')}</p>
            </div>
            <Info className="w-4 h-4 text-zinc-300" />
          </div>
          <div className="p-3 md:p-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-zinc-950 dark:text-zinc-200 ml-1">
                  {t('fields.name')} <span className="text-red-500">*</span>
                </label>
                <input
                  required
                  type="text"
                  placeholder={t('placeholders.name')}
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full mt-3 px-4 py-3 bg-transparent border border-zinc-300 dark:border-zinc-800 rounded-lg focus:ring-1 focus:ring-zinc-500/5 transition-all outline-none text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
                />
                <p className="text-zinc-600 dark:text-zinc-300 ml-1">{t('fields.nameDesc')}</p>
              </div>

              <div className="space-y-2">
                <label className="text-zinc-950 dark:text-zinc-200 ml-1">
                  {t('fields.code')} <span className="text-red-500">*</span>
                </label>
                <div className="relative group mt-3">
                  <input
                    type="text"
                    placeholder={t('placeholders.code')}
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    className={`w-full pr-12 pl-4 py-3 bg-transparent border ${errors.code ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-800'} rounded-lg focus:ring-1 focus:ring-zinc-500/5 transition-all outline-none text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 `}
                  />
                  <button
                    type="button"
                    onClick={generateRandomCode}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                    title={t('actions.generateCode')}
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-zinc-600 dark:text-zinc-300 ml-1">{t('fields.codeDesc')}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-zinc-950 dark:text-zinc-200 ml-1">{t('fields.type')}</label>
                <div className="mt-3">
                  <Select
                    value={form.type}
                    onChange={(val) => setForm({ ...form, type: val })}
                    options={[
                      { label: t('types.percentage'), value: "percentage" },
                      { label: t('types.flat'), value: "fixed_amount" },
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-zinc-950 dark:text-zinc-200 ml-1">
                  {form.type === 'percentage' ? t('fields.amountPercentage') : t('fields.amount')} <span className="text-red-500">*</span>
                </label>
                <div className="relative mt-3 group">
                  <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none text-zinc-600 dark:text-zinc-300 transition-colors">
                    {form.type === 'percentage' ? <Percent className="w-4 h-4" /> : <DollarSign className="w-4 h-4" />}
                  </div>
                  <input
                    required
                    type="number"
                    step="0.01"
                    placeholder={t('placeholders.amount')}
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    className={`w-full pl-12 pr-4 py-3 bg-transparent border ${errors.amount ? 'border-red-500' : 'border-zinc-300 dark:border-zinc-800'} rounded-lg outline-none focus:ring-1 focus:ring-zinc-500/5 transition-all text-zinc-950 dark:text-zinc-200 placeholder:text-zinc-400 dark:placeholder:text-zinc-600`}
                  />
                </div>
                <p className="text-zinc-600 dark:text-zinc-300 ml-1">
                  {form.type === 'percentage' ? t('fields.amountDescPercentage') : t('fields.amountDescFixed')}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section: Usage and Expiry */}
        <section className="bg-white dark:bg-[#111] border border-zinc-300 dark:border-zinc-800 rounded-xl">
          <div className="px-8 py-6 border-b border-zinc-300 dark:border-zinc-800/50 flex items-center justify-between">
            <div className="space-y-1">
              <h2 className="text-zinc-950 dark:text-zinc-200 ">{t('sections.usage')}</h2>
              <p className="text-zinc-600 dark:text-zinc-300 ">{t('sections.usageDesc')}</p>
            </div>
            <RefreshCw className="w-4 h-4 text-zinc-300" />
          </div>
          <div className="p-3 md:p-8 space-y-4">
            <ToggleItem
              label={t('fields.usageLimit')}
              description={t('fields.usageLimitDesc')}
              enabled={hasUsageLimit}
              onChange={setHasUsageLimit}
              icon={Users}
            >
              <div className="max-w-xs">
                <input
                  type="number"
                  placeholder={t('placeholders.unlimited')}
                  value={form.usage_limit}
                  onChange={(e) => setForm({ ...form, usage_limit: e.target.value })}
                  className="w-full px-3 py-2 bg-transparent border border-zinc-300 dark:border-zinc-800 rounded-lg focus:ring-1 focus:ring-zinc-500/5 transition-all outline-none text-zinc-950 dark:text-zinc-200"
                />
              </div>
            </ToggleItem>

            <ToggleItem
              label={t('fields.expiresAt')}
              description={t('fields.expiresAtDesc')}
              enabled={hasExpiryDate}
              onChange={setHasExpiryDate}
              icon={Calendar}
            >
              <div className="max-w-xs">
                <input
                  type="date"
                  value={form.expires_at}
                  onChange={(e) => setForm({ ...form, expires_at: e.target.value })}
                  className="w-full px-3 py-2 bg-transparent border border-zinc-300 dark:border-zinc-800 rounded-lg focus:ring-1 focus:ring-zinc-500/5 transition-all outline-none text-zinc-950 dark:text-zinc-200"
                />
              </div>
            </ToggleItem>

            <ToggleItem
              label={t('fields.restrictedTo')}
              description={t('fields.restrictedToDesc')}
              enabled={hasProductRestrictions}
              onChange={setHasProductRestrictions}
              icon={Package}
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {products.map(product => (
                  <div
                    key={product.id}
                    onClick={() => toggleProductRestriction(product.id)}
                    className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${form.restricted_to.includes(product.id)
                      ? 'bg-zinc-100 dark:bg-zinc-200/10 border-zinc-950 dark:border-white'
                      : 'bg-transparent border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-white/10'
                      }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${form.restricted_to.includes(product.id)
                      ? 'bg-[#111] dark:bg-zinc-200 text-zinc-200 dark:text-black'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-400'
                      }`}>
                      <Package className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className={` truncate ${form.restricted_to.includes(product.id) ? 'text-zinc-950 dark:text-zinc-200' : 'text-zinc-700 dark:text-zinc-300'}`}>
                        {product.name}
                      </div>
                      <div className="text-zinc-400 er">${product.price}</div>
                    </div>
                  </div>
                ))}
              </div>
            </ToggleItem>

            <ToggleItem
              label={t('fields.subscriptionCycles')}
              description={t('fields.subscriptionCyclesDesc')}
              enabled={hasSubscriptionCycles}
              onChange={setHasSubscriptionCycles}
              icon={RefreshCw}
            >
              <div className="max-w-xs">
                <input
                  type="number"
                  placeholder={t('placeholders.indefinite')}
                  value={form.subscription_cycles}
                  onChange={(e) => setForm({ ...form, subscription_cycles: e.target.value })}
                  className="w-full px-3 py-2 bg-transparent border border-zinc-300 dark:border-zinc-800 rounded-lg focus:ring-1 focus:ring-zinc-500/5 transition-all outline-none text-zinc-950 dark:text-zinc-200"
                />
              </div>
            </ToggleItem>

            <div className="pt-4 mt-4 border-t border-zinc-300 dark:border-zinc-800/50">
              <div
                onClick={() => setForm(prev => ({ ...prev, preserve_on_plan_change: !prev.preserve_on_plan_change }))}
                className="flex items-center justify-between p-3 gap-4 cursor-pointer"
              >
                <div className="flex-1 min-w-0">
                  <h4 className="text-zinc-950 dark:text-zinc-200 mb-1">{t('fields.preserveOnPlanChange')}</h4>
                  <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 tracking-tight leading-relaxed">
                    {t('fields.preserveOnPlanChangeDesc')}
                  </p>
                </div>
                <button
                  type="button"
                  className={`w-10 h-5 rounded-full relative transition-colors ${form.preserve_on_plan_change ? "bg-[#111] dark:bg-zinc-200" : "bg-zinc-200 dark:bg-zinc-800"}`}
                >
                  <div className={`absolute top-1 w-3 h-3 rounded-full bg-white dark:bg-[#111]  transition-all duration-300 ${form.preserve_on_plan_change ? "left-6" : "left-1"}`} />
                </button>
              </div>
            </div>
          </div>
        </section>

        {errors.global && (
          <div className="p-4 bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl flex items-start gap-3">
            <Info className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-red-600 dark:text-red-400 ">{errors.global}</p>
          </div>
        )}

        {/* Form Actions Footer */}
        <div className="flex items-center justify-end gap-4">
          <Link
            href="/sales/discounts"
            className="px-3 py-2 bg-white  dark:bg-[#111] border border-zinc-400 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700 text-zinc-600 dark:text-zinc-300 rounded-lg transition-all active:scale-95"
          >
            {t('actions.cancel')}
          </Link>
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-3 py-2 bg-[#111] dark:bg-zinc-50  hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-200 dark:text-black rounded-lg transition-all active:scale-95 shadow-xl shadow-zinc-500/10 disabled:opacity-50 flex items-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? t('actions.processing') : (isEdit ? t('actions.save') : t('actions.create'))}
          </button>
        </div>
      </form>
    </div>
  );
}
