"use client";

import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { Sun, Moon } from "lucide-react";
import { Grid } from "@/components/ui/GridPattern";
import { Wordmark } from "@/components/ui/Wordmark";
import { LanguageMenu } from "@/components/layout/Header/language-menu.client";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { FooterDisclaimer } from "@/components/layout/FooterDisclaimer";
import type { CountryRaw } from "@/features/onboarding/types";
import { useNewBusinessWizard } from "../hooks/use-new-business-wizard";
import { BusinessDetailsForm } from "./business-details-form.client";
import { InlineAuthForm } from "./inline-auth-form.client";

interface NewBusinessWizardClientProps {
  initialCountries?: CountryRaw[];
  referredByCode?: string;
}

export function NewBusinessWizardClient({ initialCountries, referredByCode }: NewBusinessWizardClientProps) {
  const currentLocale = useLocale();
  const t = useTranslations("NewBusinessWizard");

  const {
    step,
    setStep,
    mounted,
    title,
    setTitle,
    websiteUrl,
    setWebsiteUrl,
    country,
    setCountry,
    category,
    setCategory,
    categories,
    submitting,
    countries,
    titleError,
    setTitleError,
    countryError,
    setCountryError,
    isPostAuthRetry,
    authEmail,
    setAuthEmail,
    otpCode,
    setOtpCode,
    otpSent,
    resendTimer,
    authLoading,
    authError,
    otpInputRef,
    handleThemeToggle,
    handleSubmitStep1,
    handleSendOtp,
    handleVerifyOtp,
    user,
    loading,
    theme,
  } = useNewBusinessWizard(initialCountries, referredByCode);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen space-y-4 bg-white dark:bg-zinc-950 antialiased text-neutral-900 dark:text-neutral-50 select-none">
        <div className="w-10 h-10 border-4 border-zinc-300 border-t-zinc-900 rounded-full animate-spin dark:border-zinc-800 dark:border-t-zinc-200" />
        <p className="text-zinc-600 dark:text-zinc-400 text-sm">{t("validatingSession")}</p>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col justify-between min-h-screen w-full overflow-x-hidden bg-white dark:bg-zinc-950 antialiased select-none">
      {/* Grid & Blurs Background */}
      <div className="absolute inset-0 isolate overflow-hidden bg-white dark:bg-zinc-950 pointer-events-none">
        <div
          className={cn(
            "absolute inset-y-0 left-1/2 w-[1200px] -translate-x-1/2",
            "[mask-composite:intersect] [mask-image:linear-gradient(black,transparent_320px),linear-gradient(90deg,transparent,black_5%,black_95%,transparent)]"
          )}
        >
          <Grid
            cellSize={60}
            patternOffset={[0.75, 0]}
            className="text-neutral-200/60 dark:text-zinc-800/40"
          />
        </div>

        {[...Array(2)].map((_, idx) => (
          <div
            key={idx}
            className={cn(
              "absolute left-1/2 top-6 size-[80px] -translate-x-1/2 -translate-y-1/2 scale-x-[1.6]",
              idx === 0 ? "mix-blend-overlay" : "opacity-10 dark:opacity-5"
            )}
          >
            {[...Array(idx === 0 ? 2 : 1)].map((_, innerIdx) => (
              <div
                key={innerIdx}
                className="absolute -inset-16 mix-blend-overlay blur-[50px] saturate-[2] bg-[conic-gradient(from_90deg,#F00_5deg,#EAB308_63deg,#5CFF80_115deg,#1E00FF_170deg,#855AFC_220deg,#3A8BFD_286deg,#F00_360deg)]"
              />
            ))}
          </div>
        ))}
      </div>

      {/* Header Bar */}
      <div className="relative w-full flex items-center justify-between px-6 lg:px-8 py-6 z-30">
        <Link href="/">
          <Wordmark className="h-8" />
        </Link>
        <div className="flex items-center gap-2">
          <LanguageMenu currentLocale={currentLocale} />
          <button
            onClick={handleThemeToggle}
            className="group p-2 cursor-pointer text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 bg-zinc-100 dark:bg-zinc-200/[0.05] hover:bg-zinc-100 dark:hover:bg-white/[0.06] rounded-md transition-all border border-transparent hover:border-zinc-300 dark:hover:border-white/10"
          >
            {mounted && theme === "dark" ? (
              <Sun className="w-4.5 h-4.5 transition-transform duration-500 group-hover:rotate-[360deg]" />
            ) : (
              <Moon className="w-4.5 h-4.5 transition-transform duration-1000 group-hover:rotate-[360deg]" />
            )}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="relative flex flex-col items-center justify-center grow px-4 -mt-16 z-10 w-full">
        <div className="w-full max-w-[480px] animate-fade-in-blur">
          <div className="text-center">
            <h3 className="text-2xl text-neutral-900 dark:text-neutral-50 tracking-tight font-medium">
              {step === 1 ? t("createTitle") : t("secureTitle")}
            </h3>
            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
              {step === 1 ? t("createDesc") : t("secureDesc", { title })}
            </p>
          </div>

          <div className="mt-8 bg-white dark:bg-[#0e0e11]/40 border border-neutral-200 dark:border-white/[0.06] rounded-[24px] p-6 lg:p-8">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="form-details"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                >
                  <BusinessDetailsForm
                    title={title}
                    setTitle={setTitle}
                    websiteUrl={websiteUrl}
                    setWebsiteUrl={setWebsiteUrl}
                    country={country}
                    setCountry={setCountry}
                    category={category}
                    setCategory={setCategory}
                    categories={categories}
                    countries={countries}
                    submitting={submitting}
                    titleError={titleError}
                    setTitleError={setTitleError}
                    countryError={countryError}
                    setCountryError={setCountryError}
                    isPostAuthRetry={isPostAuthRetry}
                    isUserAuthenticated={!!user}
                    onSubmit={handleSubmitStep1}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="guest-auth"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                >
                  <InlineAuthForm
                    onBack={() => setStep(1)}
                    authEmail={authEmail}
                    setAuthEmail={setAuthEmail}
                    otpCode={otpCode}
                    setOtpCode={setOtpCode}
                    otpSent={otpSent}
                    resendTimer={resendTimer}
                    authLoading={authLoading}
                    authError={authError}
                    otpInputRef={otpInputRef}
                    onSendOtp={handleSendOtp}
                    onVerifyOtp={handleVerifyOtp}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <FooterDisclaimer showMerchantPolicy={true} />
    </div>
  );
}
