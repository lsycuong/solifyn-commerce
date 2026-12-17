"use client";

import { useMemo } from "react";
import { useTranslations, useLocale } from "next-intl";
import { Link } from "@/i18n/routing";
import { Building2, Globe, Tag, MapPin, Loader2, Sun, Moon, HelpCircle, LogOut } from "lucide-react";
import { Grid } from "@/components/ui/GridPattern";
import { Wordmark } from "@/components/ui/Wordmark";
import { LanguageMenu } from "@/components/layout/Header/language-menu.client";
import { cn } from "@/lib/utils";
import { Select } from "@/components/ui/Select";
import { FooterDisclaimer } from "@/components/layout/FooterDisclaimer";
import { useOnboarding } from "../hooks/use-onboarding";
import type { CountryRaw } from "../types";

interface OnboardingClientProps {
  initialCountries: CountryRaw[];
  locale: string;
}

export function OnboardingClient({ initialCountries }: OnboardingClientProps) {
  const t = useTranslations("Onboarding");
  const currentLocale = useLocale();
  const {
    form, setForm, loading, error, mounted, theme, handleThemeToggle, handleLogout, handleSubmit, isFormValid,
    step, productForm, setProductForm, productBillingPeriod, setProductBillingPeriod, handleProductSubmit
  } = useOnboarding(initialCountries);

  const categories = ["SaaS/AI or Digital products", "Physical products", "Service", "Edtech", "Gaming", "Others"];

  // Memoize and format country list with flag images
  const countryOptions = useMemo(() => {
    if (!initialCountries || initialCountries.length === 0) {
      return [
        { value: "Vietnam", searchLabel: "Vietnam", label: <div className="flex items-center gap-2"><img src="https://flagcdn.com/vn.svg" alt="Vietnam" className="w-4.5 h-3 object-cover rounded-sm" /><span>Vietnam</span></div> },
        { value: "United States", searchLabel: "United States", label: <div className="flex items-center gap-2"><img src="https://flagcdn.com/us.svg" alt="United States" className="w-4.5 h-3 object-cover rounded-sm" /><span>United States</span></div> },
        { value: "Singapore", searchLabel: "Singapore", label: <div className="flex items-center gap-2"><img src="https://flagcdn.com/sg.svg" alt="Singapore" className="w-4.5 h-3 object-cover rounded-sm" /><span>Singapore</span></div> }
      ];
    }
    return initialCountries
      .map((c) => ({
        value: c.name.common,
        searchLabel: c.name.common,
        label: (
          <div className="flex items-center gap-2">
            <img src={c.flags.svg} alt={c.name.common} className="w-4.5 h-3 object-cover rounded-sm" />
            <span className="truncate">{c.name.common}</span>
          </div>
        ),
      }))
      .sort((a, b) => a.searchLabel.localeCompare(b.searchLabel));
  }, [initialCountries]);

  return (
    <div className="relative flex flex-col justify-between min-h-screen w-full overflow-x-hidden bg-white dark:bg-zinc-950 antialiased select-none">
      <div className="absolute inset-0 isolate overflow-hidden bg-white dark:bg-zinc-950 pointer-events-none">
        <div className={cn("absolute inset-y-0 left-1/2 w-[1200px] -translate-x-1/2", "[mask-composite:intersect] [mask-image:linear-gradient(black,transparent_320px),linear-gradient(90deg,transparent,black_5%,black_95%,transparent)]")}>
          <Grid cellSize={60} patternOffset={[0.75, 0]} className="text-neutral-200/60 dark:text-zinc-800/40" />
        </div>
        {[...Array(2)].map((_, idx) => (
          <div key={idx} className={cn("absolute left-1/2 top-6 size-[80px] -translate-x-1/2 -translate-y-1/2 scale-x-[1.6]", idx === 0 ? "mix-blend-overlay" : "opacity-10 dark:opacity-5")}>
            {[...Array(idx === 0 ? 2 : 1)].map((_, innerIdx) => (
              <div key={innerIdx} className="absolute -inset-16 mix-blend-overlay blur-[50px] saturate-[2] bg-[conic-gradient(from_90deg,#F00_5deg,#EAB308_63deg,#5CFF80_115deg,#1E00FF_170deg,#855AFC_220deg,#3A8BFD_286deg,#F00_360deg)]" />
            ))}
          </div>
        ))}
      </div>

      <div className="relative w-full flex items-center justify-between px-6 lg:px-8 py-6 z-30">
        <Link href="/"><Wordmark className="h-8" /></Link>
        <div className="flex items-center gap-2">
          <LanguageMenu currentLocale={currentLocale} />
          <button onClick={handleThemeToggle} className="group h-11 w-11 lg:h-auto lg:w-auto flex items-center justify-center lg:p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-md transition-all border border-transparent hover:border-zinc-300 dark:hover:border-white/10">
            {mounted && theme === "dark" ? <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" /> : <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />}
          </button>
          <button onClick={handleLogout} title={t("logout")} className="group h-11 w-11 lg:h-auto lg:w-auto flex items-center justify-center lg:p-2 cursor-pointer text-red-500 dark:text-red-400 hover:text-red-650 dark:hover:text-red-300 bg-red-50 dark:bg-red-500/[0.05] hover:bg-red-100 dark:hover:bg-red-500/[0.1] rounded-md transition-all border border-transparent hover:border-red-300 dark:hover:border-red-500/10 flex items-center gap-1.5 text-xs font-medium">
            <LogOut className="w-4 h-4" /><span>{t("logout")}</span>
          </button>
        </div>
      </div>

      <div className="relative flex flex-col items-center justify-center grow px-4 py-8 z-10 w-full">
        <div className="w-full max-w-[480px] animate-fade-in-blur">
          <div className="text-center">
            <h3 className="text-2xl text-neutral-900 dark:text-neutral-50 tracking-tight">
              {step === 'business' ? t("title") : t("productStepTitle")}
            </h3>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              {step === 'business' ? t("formDesc") : t("productStepDesc")}
            </p>
          </div>

          {step === 'business' ? (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5 bg-white dark:bg-[#0e0e11]/40 border border-neutral-200 dark:border-white/[0.06] rounded-[24px] p-6 lg:p-8">
              {error && <p className="text-sm text-red-500 bg-red-500/5 dark:bg-red-500/10 p-3 rounded-lg border border-red-500/10 animate-fade-in-blur">{error}</p>}

              <div className="space-y-2">
                <label htmlFor="storeName" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("businessName")} <span className="text-red-500">*</span></label>
                <div className="relative flex items-center">
                  <Building2 className="w-4 h-4 text-neutral-400 absolute left-3.5 z-10" />
                  <input id="storeName" type="text" required placeholder="Acme Inc." value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} className="block w-full min-w-0 appearance-none rounded-lg border border-zinc-200 dark:border-zinc-800/80 pl-11 pr-3 py-2.5 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-zinc-400 dark:focus:border-zinc-700 focus:outline-none focus:ring-4 focus:ring-zinc-500/5 dark:focus:ring-white/5 sm:text-sm transition-all" />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="websiteUrl" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("website")} <span className="text-neutral-400">{t("optional")}</span></label>
                <div className="relative flex items-center">
                  <Globe className="w-4 h-4 text-neutral-400 absolute left-3.5 z-10" />
                  <input id="websiteUrl" type="url" placeholder="https://example.com" value={form.websiteUrl} onChange={(e) => setForm({ ...form, websiteUrl: e.target.value })} className="block w-full min-w-0 appearance-none rounded-lg border border-zinc-200 dark:border-zinc-800/80 pl-11 pr-3 py-2.5 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-zinc-400 dark:focus:border-zinc-700 focus:outline-none focus:ring-4 focus:ring-zinc-500/5 dark:focus:ring-white/5 sm:text-sm transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="space-y-2">
                  <label htmlFor="category" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("category")} <span className="text-red-500">*</span></label>
                  <Select id="category" options={categories.map((cat) => ({ value: cat, label: cat, searchLabel: cat }))} value={form.category} onChange={(val) => setForm({ ...form, category: val })} placeholder={t("selectCategory")} prefixIcon={<Tag className="w-4 h-4 text-neutral-400" />} searchable={false} dropDirection="up" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="location" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("location")} <span className="text-red-500">*</span></label>
                  <Select id="location" options={countryOptions} value={form.location} onChange={(val) => setForm({ ...form, location: val })} placeholder={t("selectCountry")} prefixIcon={<MapPin className="w-4 h-4 text-neutral-400" />} searchable={true} dropDirection="up" />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="referralSource" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("referralLabel")} <span className="text-red-500">*</span></label>
                <Select id="referralSource" options={[
                  { value: "x/twitter", label: t("referralSources.twitter"), searchLabel: t("referralSources.twitter") },
                  { value: "youtube", label: t("referralSources.youtube"), searchLabel: t("referralSources.youtube") },
                  { value: "linkedin", label: t("referralSources.linkedin"), searchLabel: t("referralSources.linkedin") },
                  { value: "reddit", label: t("referralSources.reddit"), searchLabel: t("referralSources.reddit") },
                  { value: "chatgpt", label: t("referralSources.chatgpt"), searchLabel: t("referralSources.chatgpt") },
                  { value: "google search", label: t("referralSources.google"), searchLabel: t("referralSources.google") },
                  { value: "instagram", label: t("referralSources.instagram"), searchLabel: t("referralSources.instagram") },
                  { value: "referred by someone", label: t("referralSources.referred"), searchLabel: t("referralSources.referred") },
                  { value: "others", label: t("referralSources.others"), searchLabel: t("referralSources.others") }
                ]} value={form.referralSource} onChange={(val) => setForm({ ...form, referralSource: val })} placeholder={t("selectOption")} prefixIcon={<HelpCircle className="w-4 h-4 text-neutral-400" />} searchable={false} dropDirection="up" maxHeight={440} />
              </div>

              <button type="submit" disabled={loading || !isFormValid} className="w-full flex justify-center items-center gap-2 rounded-md bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 text-zinc-200 dark:text-neutral-950 py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none">
                {loading ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : t("createBtn")}
              </button>
            </form>
          ) : (
            <form onSubmit={handleProductSubmit} className="mt-8 space-y-5 bg-white dark:bg-[#0e0e11]/40 border border-neutral-200 dark:border-white/[0.06] rounded-[24px] p-6 lg:p-8">
              {error && <p className="text-sm text-red-500 bg-red-500/5 dark:bg-red-500/10 p-3 rounded-lg border border-red-500/10 animate-fade-in-blur">{error}</p>}

              <div className="space-y-2">
                <label htmlFor="productName" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("productName")} <span className="text-red-500">*</span></label>
                <div className="relative flex items-center">
                  <Tag className="w-4 h-4 text-neutral-400 absolute left-3.5 z-10" />
                  <input id="productName" type="text" required placeholder={t("productNamePlaceholder")} value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className="block w-full min-w-0 appearance-none rounded-lg border border-zinc-200 dark:border-zinc-800/80 pl-11 pr-3 py-2.5 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-zinc-400 dark:focus:border-zinc-700 focus:outline-none focus:ring-4 focus:ring-zinc-500/5 dark:focus:ring-white/5 sm:text-sm transition-all" />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="productPrice" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("productPrice")} <span className="text-red-500">*</span></label>
                <div className="relative flex items-center">
                  <span className="text-neutral-400 absolute left-4 z-10 text-sm font-medium">$</span>
                  <input id="productPrice" type="number" min="0" step="0.01" required placeholder={t("productPricePlaceholder")} value={productForm.price} onChange={(e) => setProductForm({ ...productForm, price: e.target.value })} className="block w-full min-w-0 appearance-none rounded-lg border border-zinc-200 dark:border-zinc-800/80 pl-11 pr-3 py-2.5 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-zinc-400 dark:focus:border-zinc-700 focus:outline-none focus:ring-4 focus:ring-zinc-500/5 dark:focus:ring-white/5 sm:text-sm transition-all" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm text-neutral-700 dark:text-neutral-300">{t("productType")} <span className="text-red-500">*</span></label>
                <div className="flex p-1 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800/80">
                  <button
                    type="button"
                    onClick={() => setProductForm({ ...productForm, pricingType: "one_time" })}
                    className={cn(
                      "flex-1 py-1.5 text-sm font-medium rounded-md transition-all",
                      productForm.pricingType === "one_time"
                        ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                    )}
                  >
                    {t("oneTime")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductForm({ ...productForm, pricingType: "renewal" })}
                    className={cn(
                      "flex-1 py-1.5 text-sm font-medium rounded-md transition-all",
                      productForm.pricingType === "renewal"
                        ? "bg-white dark:bg-zinc-800 text-zinc-950 dark:text-zinc-50 shadow-sm border border-zinc-200/50 dark:border-zinc-700/50"
                        : "text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
                    )}
                  >
                    {t("subscription")}
                  </button>
                </div>
              </div>

              {productForm.pricingType === "renewal" && (
                <div className="space-y-2 animate-fade-in-blur">
                  <label htmlFor="billingPeriod" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("billingPeriod")} <span className="text-red-500">*</span></label>
                  <Select
                    searchable={false}
                    id="billingPeriod"
                    options={[
                      { value: "weekly", label: t("weekly"), searchLabel: t("weekly") },
                      { value: "monthly", label: t("monthly"), searchLabel: t("monthly") },
                      { value: "yearly", label: t("yearly"), searchLabel: t("yearly") }
                    ]}
                    value={productBillingPeriod}
                    onChange={(val: any) => setProductBillingPeriod(val)}
                  />
                </div>
              )}

              <div className="space-y-2">
                <label htmlFor="productDesc" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("productDesc")} <span className="text-neutral-400">{t("optional")}</span></label>
                <textarea id="productDesc" rows={3} placeholder={t("productDescPlaceholder")} value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} className="block w-full min-w-0 appearance-none rounded-lg border border-zinc-200 dark:border-zinc-800/80 px-3.5 py-2.5 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-zinc-400 dark:focus:border-zinc-700 focus:outline-none focus:ring-4 focus:ring-zinc-500/5 dark:focus:ring-white/5 sm:text-sm transition-all resize-none bg-transparent" />
              </div>

              <button type="submit" disabled={loading || !productForm.name.trim() || !productForm.price} className="w-full flex justify-center items-center gap-2 rounded-md bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 text-zinc-200 dark:text-neutral-950 py-3 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none">
                {loading ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : t("createProductBtn")}
              </button>
            </form>
          )}
        </div>
      </div>
      <FooterDisclaimer showMerchantPolicy={true} />
    </div>
  );
}
