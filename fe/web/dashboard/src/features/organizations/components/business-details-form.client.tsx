"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { Building2, Globe, ArrowRight, Loader2, MapPin, Tag } from "lucide-react";
import { Select } from "@/components/ui/Select";

interface BusinessDetailsFormProps {
  title: string;
  setTitle: (val: string) => void;
  websiteUrl: string;
  setWebsiteUrl: (val: string) => void;
  country: string;
  setCountry: (val: string) => void;
  category: string;
  setCategory: (val: string) => void;
  categories: string[];
  countries: Array<{ label: React.ReactNode; value: string; searchLabel: string }>;
  submitting: boolean;
  titleError: string | null;
  setTitleError: (val: string | null) => void;
  countryError: string | null;
  setCountryError: (val: string | null) => void;
  isPostAuthRetry: boolean;
  isUserAuthenticated: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export function BusinessDetailsForm({
  title,
  setTitle,
  websiteUrl,
  setWebsiteUrl,
  country,
  setCountry,
  category,
  setCategory,
  categories,
  countries,
  submitting,
  titleError,
  setTitleError,
  countryError,
  setCountryError,
  isPostAuthRetry,
  isUserAuthenticated,
  onSubmit,
}: BusinessDetailsFormProps) {
  const t = useTranslations("NewBusinessWizard");

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {/* Business Title Field */}
      <div className="space-y-2">
        <label htmlFor="title" className="block text-sm text-neutral-700 dark:text-neutral-300">
          {t("businessTitleLabel")} <span className="text-red-500">*</span>
        </label>
        <div className="relative flex items-center">
          <Building2 className={`w-4 h-4 absolute left-3.5 z-10 ${titleError ? 'text-red-400' : 'text-neutral-400'}`} />
          <input
            id="title"
            type="text"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (titleError) setTitleError(null);
            }}
            placeholder={t("businessTitlePlaceholder")}
            className={`block w-full min-w-0 appearance-none rounded-lg border pl-11 pr-3 py-2.5 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:ring-4 sm:text-sm transition-all ${titleError
              ? 'border-red-400 dark:border-red-500/60 bg-red-50 dark:bg-red-500/[0.05] focus:border-red-400 dark:focus:border-red-500 focus:ring-red-500/10 dark:focus:ring-red-500/10'
              : 'border-zinc-200 dark:border-zinc-800/80 focus:border-zinc-400 dark:focus:border-zinc-700 focus:ring-zinc-500/5 dark:focus:ring-white/5'
              }`}
          />
        </div>
        {titleError && (
          <p className="text-xs text-red-500 flex items-center gap-1.5 mt-1">
            <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 4a.75.75 0 011.5 0v3.5a.75.75 0 01-1.5 0V5zm.75 6.5a.875.875 0 110-1.75.875.875 0 010 1.75z" />
            </svg>
            {titleError}
          </p>
        )}
      </div>

      {/* Website URL Field */}
      <div className="space-y-2">
        <label htmlFor="websiteUrl" className="block text-sm text-neutral-700 dark:text-neutral-300">
          {t("websiteUrlLabel")} <span className="text-neutral-400">{t("optional")}</span>
        </label>
        <div className="relative flex items-center">
          <Globe className="w-4 h-4 text-neutral-400 absolute left-3.5 z-10" />
          <input
            id="websiteUrl"
            type="url"
            value={websiteUrl}
            onChange={(e) => setWebsiteUrl(e.target.value)}
            placeholder={t("websiteUrlPlaceholder")}
            className="block w-full min-w-0 appearance-none rounded-lg border border-zinc-200 dark:border-zinc-800/80 pl-11 pr-3 py-2.5 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-zinc-400 dark:focus:border-zinc-700 focus:outline-none focus:ring-4 focus:ring-zinc-500/5 dark:focus:ring-white/5 sm:text-sm transition-all"
          />
        </div>
      </div>

      {/* Country Selection */}
      <div className="grid grid-cols-1 gap-4">
        <div className="space-y-2">
          <label htmlFor="country" className="block text-sm text-neutral-700 dark:text-neutral-300">
            {t("countryLabel")} <span className="text-red-500">*</span>
          </label>
          <Select
            id="country"
            options={countries}
            value={country}
            onChange={(val) => {
              setCountry(val);
              if (countryError) setCountryError(null);
            }}
            placeholder={t("selectCountry")}
            prefixIcon={<MapPin className="w-4 h-4 text-neutral-400" />}
            searchable={true}
            dropDirection="up"
          />
          {countryError && (
            <p className="text-xs text-red-500 flex items-center gap-1.5 mt-1">
              <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 4a.75.75 0 011.5 0v3.5a.75.75 0 01-1.5 0V5zm.75 6.5a.875.875 0 110-1.75.875.875 0 010 1.75z" />
              </svg>
              {countryError}
            </p>
          )}
        </div>

        {/* Category Selection */}
        <div className="space-y-2">
          <label htmlFor="category" className="block text-sm text-neutral-700 dark:text-neutral-300">
            {t("categoryLabel")} <span className="text-red-500">*</span>
          </label>
          <Select
            id="category"
            options={categories.map((cat) => ({ value: cat, label: cat, searchLabel: cat }))}
            value={category}
            onChange={(val) => setCategory(val)}
            placeholder={t("selectCategory")}
            prefixIcon={<Tag className="w-4 h-4 text-neutral-400" />}
            searchable={false}
            dropDirection="up"
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={submitting}
        className="w-full flex justify-center items-center gap-2 rounded-md bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 text-zinc-200 dark:text-neutral-950 py-3 px-4 text-sm  focus:outline-none focus:ring-2 focus:ring-neutral-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin text-current" />
        ) : (isUserAuthenticated || isPostAuthRetry) ? (
          t("createBusinessBtn")
        ) : (
          t("continueVerificationBtn")
        )}
        {!submitting && <ArrowRight className="w-4.5 h-4.5" />}
      </button>
    </form>
  );
}
