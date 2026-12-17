"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { AuthAlternativeBanner } from "@/components/ui/AuthAlternativeBanner";
import { useRegister } from "../hooks/use-register";


export function SignupClient() {
  const t = useTranslations("Auth");
  const {
    email, setEmail, otp, setOtp, step, setStep, loading, error, resendTimer, otpInputRef, handleSendOtp, handleVerifyOtp
  } = useRegister();

  const [socialUrls, setSocialUrls] = useState({ google: "", github: "" });

  useEffect(() => {
    const getSocialAuthUrl = (provider: "google" | "github") => {
      const pathParts = window.location.pathname.split("/").filter(Boolean);
      const locales = ["en", "ar", "de", "es", "fr", "id", "nl", "pt-BR", "sv", "th", "zh-CN", "zh-HK"];
      const locale = locales.includes(pathParts[0]) ? pathParts[0] : "en";
      const callbackUrl = `${window.location.origin}/${locale}/auth/callback`;
      const backendUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || "http://localhost:8000";
      return `${backendUrl}/auth/${provider}?redirect_to=${encodeURIComponent(callbackUrl)}`;
    };

    const google = getSocialAuthUrl("google");
    const github = getSocialAuthUrl("github");
    setTimeout(() => {
      setSocialUrls({ google, github });
    }, 0);
  }, []);

  return (
    <AuthLayout>
      <div className="w-full max-w-sm mx-auto animate-fade-in-blur">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="email-step"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
            >
              <div className="text-center">
                <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50 tracking-tight">{t("titleRegister")}</h3>
                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">{t("registerDesc")}</p>
              </div>

              <form onSubmit={handleSendOtp} className="mt-8 space-y-6">
                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm text-neutral-700 dark:text-neutral-300">{t("workEmail")}</label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoFocus
                    placeholder={t("emailPlaceholder")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full min-w-0 appearance-none rounded-md border border-neutral-300 dark:border-white/10 px-3 py-2.5 bg-white dark:bg-zinc-950/30 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-black dark:focus:border-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white sm:text-sm transition-all"
                  />
                </div>

                {error && (
                  <p className="text-sm text-red-500 bg-red-500/5 dark:bg-red-500/10 p-3 rounded-lg border border-red-500/10">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center gap-2 rounded-md bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 text-zinc-200 dark:text-neutral-950 py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : t("continueWithEmail")}
                </button>

                <div className="relative py-2">
                  <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-neutral-200 dark:border-zinc-800"></div></div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-white dark:bg-zinc-950 px-3 text-neutral-400 dark:text-neutral-500">{t("orContinueWith")}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={socialUrls.google}
                    className="flex justify-center items-center gap-2 rounded-md border border-neutral-300 dark:border-white/10 bg-white dark:bg-zinc-900/10 py-2.5 px-3 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-zinc-900/30 transition-all active:scale-[0.98]"
                  >
                    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                    </svg>
                    Google
                  </a>
                  <a
                    href={socialUrls.github}
                    className="flex justify-center items-center gap-2 rounded-md border border-neutral-300 dark:border-white/10 bg-white dark:bg-zinc-900/10 py-2.5 px-3 text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-zinc-900/30 transition-all active:scale-[0.98]"
                  >
                    <svg className="h-4 w-4 shrink-0 fill-current" viewBox="0 0 24 24">
                      <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                    </svg>
                    GitHub
                  </a>
                </div>
              </form>

              <p className="mt-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
                <span>{t("alreadyHaveAccount")}&nbsp;</span>
                <Link href="/signin" className="text-neutral-700 font-medium dark:text-neutral-200 transition-colors hover:text-neutral-900 dark:hover:text-zinc-200">{t("logIn")}</Link>
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="otp-step"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
            >
              <div className="text-center flex flex-col items-center gap-1">
                <h3 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50 tracking-tight">{t("otpTitle")}</h3>
                <p className="text-sm text-neutral-500 dark:text-neutral-400 max-w-[280px]">
                  {t("otpEnterCode")} <strong className="text-neutral-700 dark:text-neutral-300" title={email}>{email.length > 28 ? `${email.slice(0, 25)}...` : email}</strong>
                </p>
              </div>

              <form onSubmit={handleVerifyOtp} className="mt-8 space-y-6">
                <div className="space-y-2 relative">
                  <label className="block text-sm text-center text-neutral-700 dark:text-neutral-300 mb-4">{t("verificationCode")}</label>
                  <div className="relative w-full py-2">
                    <input
                      ref={otpInputRef}
                      type="text"
                      pattern="\d*"
                      maxLength={6}
                      value={otp}
                      disabled={loading}
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-default select-none z-20"
                      autoFocus
                    />
                    <div className="flex justify-between gap-2.5">
                      {[...Array(6)].map((_, i) => {
                        const char = otp[i] || "";
                        const isFocused = i === otp.length;
                        return (
                          <div
                            key={i}
                            className={`flex h-14 w-12 items-center justify-center text-xl font-semibold rounded-lg border transition-all ${isFocused ? "border-neutral-800 ring-2 ring-neutral-200 dark:border-white dark:ring-white/20" : "border-neutral-200 bg-white dark:border-white/10 dark:bg-zinc-900/20"
                              }`}
                          >
                            {char}
                            {isFocused && !loading && <span className="animate-caret-blink h-5 w-px bg-neutral-900 dark:bg-neutral-100" />}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-red-500 bg-red-500/5 dark:bg-red-500/10 p-3 rounded-lg border border-red-500/10">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading || otp.length < 6}
                  className="w-full flex justify-center items-center gap-2 rounded-md bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 text-zinc-200 dark:text-neutral-950 py-2.5 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin text-current" /> : t("verifyAndCreate")}
                </button>

                <div className="flex flex-col items-center gap-3 text-sm">
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={resendTimer > 0 || loading}
                    className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {t("sendAgain")} {resendTimer > 0 && `(${resendTimer}s)`}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setStep(1); setOtp(""); }}
                    disabled={loading}
                    className="text-neutral-400 hover:text-neutral-600 dark:text-neutral-50 dark:hover:text-neutral-300 transition-colors disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {t("changeEmail")}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-12 w-full">
          <AuthAlternativeBanner text={t("docsCtaText")} cta={t("docsCtaLink")} href="https://docs.solifyn.com/" />
        </div>
      </div>
    </AuthLayout>
  );
}
