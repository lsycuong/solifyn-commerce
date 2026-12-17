"use client";

import React from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft, Mail, Loader2, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

interface InlineAuthFormProps {
  onBack: () => void;
  authEmail: string;
  setAuthEmail: (val: string) => void;
  otpCode: string;
  setOtpCode: (val: string) => void;
  otpSent: boolean;
  resendTimer: number;
  authLoading: boolean;
  authError: string;
  otpInputRef: React.RefObject<HTMLInputElement | null>;
  onSendOtp: (e: React.FormEvent) => void;
  onVerifyOtp: (e: React.FormEvent) => void;
}

export function InlineAuthForm({
  onBack,
  authEmail,
  setAuthEmail,
  otpCode,
  setOtpCode,
  otpSent,
  resendTimer,
  authLoading,
  authError,
  otpInputRef,
  onSendOtp,
  onVerifyOtp,
}: InlineAuthFormProps) {
  const t = useTranslations("NewBusinessWizard");
  const googleAuthUrl = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/auth/google`;

  return (
    <div className="space-y-5">
      {/* Back Button */}
      <button
        onClick={onBack}
        disabled={authLoading}
        className="inline-flex items-center gap-1.5 text-xs text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors active:scale-95 disabled:opacity-50 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        {t("editDetails")}
      </button>

      <AnimatePresence mode="wait">
        {!otpSent ? (
          <motion.form
            key="send-otp-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={onSendOtp}
            className="space-y-5"
          >
            <div className="space-y-2">
              <label htmlFor="authEmail" className="block text-sm text-neutral-700 dark:text-neutral-300">
                {t("emailLabel")}
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-neutral-400 absolute left-3.5 z-10" />
                <input
                  id="authEmail"
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder={t("emailPlaceholder")}
                  className="block w-full min-w-0 appearance-none rounded-lg border border-zinc-200 dark:border-zinc-800/80 pl-11 pr-3 py-2.5 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 dark:placeholder-neutral-500 focus:border-zinc-400 dark:focus:border-zinc-700 focus:outline-none focus:ring-4 focus:ring-zinc-500/5 dark:focus:ring-white/5 sm:text-sm transition-all"
                />
              </div>
            </div>

            {authError && (
              <p className="text-sm text-red-500 bg-red-500/5 dark:bg-red-500/10 p-3 rounded-lg border border-red-500/10">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading || !authEmail.trim()}
              className="w-full flex justify-center items-center gap-2 rounded-md bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 text-zinc-200 dark:text-neutral-950 py-3 px-4 text-sm  focus:outline-none focus:ring-2 focus:ring-neutral-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-current" />
              ) : (
                t("sendCodeBtn")
              )}
              {!authLoading && <ArrowRight className="w-4.5 h-4.5" />}
            </button>
          </motion.form>
        ) : (
          <motion.form
            key="verify-otp-form"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            onSubmit={onVerifyOtp}
            className="space-y-5"
          >
            <div className="space-y-2 relative">
              <label className="block text-sm text-center text-neutral-700 dark:text-neutral-300 mb-4">
                {t("verificationCodeLabel")}
              </label>
              <p className="text-xs text-center text-neutral-500 dark:text-neutral-400 mb-4">
                {t("sentTo")} <span className="text-neutral-700 dark:text-neutral-300 font-medium">{authEmail}</span>
              </p>

              {/* Glassmorphism OTP Grid */}
              <div className="relative w-full py-2">
                <input
                  ref={otpInputRef}
                  type="text"
                  pattern="\d*"
                  maxLength={6}
                  value={otpCode}
                  disabled={authLoading}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, "");
                    setOtpCode(val);
                  }}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-default select-none z-20"
                  autoFocus
                />
                <div className="flex justify-between gap-2.5">
                  {[...Array(6)].map((_, i) => {
                    const char = otpCode[i] || "";
                    const isFocused = i === otpCode.length;
                    return (
                      <div
                        key={i}
                        className={`flex h-14 w-12 items-center justify-center text-xl rounded-lg border transition-all ${isFocused
                          ? "border-neutral-800 ring-2 ring-neutral-200 dark:border-white dark:ring-white/20"
                          : "border-neutral-200 bg-white dark:border-white/10 dark:bg-zinc-900/20"
                          }`}
                      >
                        {char}
                        {isFocused && !authLoading && (
                          <span className="animate-caret-blink h-5 w-px bg-neutral-900 dark:bg-neutral-100" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {authError && (
              <p className="text-sm text-red-500 bg-red-500/5 dark:bg-red-500/10 p-3 rounded-lg border border-red-500/10">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading || otpCode.length < 6}
              className="w-full flex justify-center items-center gap-2 rounded-md bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 text-zinc-200 dark:text-neutral-950 py-3 px-4 text-sm  focus:outline-none focus:ring-2 focus:ring-neutral-500 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin text-current" />
              ) : (
                t("verifyCreateBtn")
              )}
            </button>

            <div className="flex justify-center text-sm pt-2">
              <button
                type="button"
                onClick={onSendOtp}
                disabled={resendTimer > 0 || authLoading}
                className="text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100 transition-colors disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
              >
                {resendTimer > 0
                  ? t("resendCodeTimer", { seconds: resendTimer })
                  : t("resendCode")}
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Divider */}
      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200 dark:border-zinc-800"></div>
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white dark:bg-zinc-950 px-3 text-neutral-400 dark:text-neutral-500 font-normal">
            {t("orSignInWith")}
          </span>
        </div>
      </div>

      {/* Google OAuth Option */}
      <a
        href={googleAuthUrl}
        className="w-full flex justify-center items-center gap-2.5 rounded-md border border-neutral-300 dark:border-white/10 bg-white dark:bg-zinc-900/10 py-2.5 px-4 text-sm text-neutral-700 dark:text-neutral-300  hover:bg-neutral-50 dark:hover:bg-zinc-900/30 transition-all active:scale-[0.98]"
      >
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            fill="#EA4335"
          />
        </svg>
        {t("googleAccount")}
      </a>
    </div>
  );
}
