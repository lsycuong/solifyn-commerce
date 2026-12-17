"use client";

import React, { useState, useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Mail, ShieldCheck, X } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (token: string) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1: Email input, 2: OTP verification
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);

  const otpInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  useEffect(() => {
    if (!isOpen) {
      setEmail("");
      setOtp("");
      setStep(1);
      setError("");
      setResendTimer(0);
    }
  }, [isOpen]);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    setError("");
    try {
      await apiFetch("/auth/otp/send", {
        method: "POST",
        body: { email },
      });
      setStep(2);
      setResendTimer(60);
      setTimeout(() => otpInputRef.current?.focus(), 100);
    } catch (err: any) {
      setError(err.message || "Failed to send verification code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (otp.length < 6) return;
    setLoading(true);
    setError("");
    try {
      const data = await apiFetch("/auth/otp/verify", {
        method: "POST",
        body: { email, code: otp },
      });

      // Save token to localStorage for subdomain compatibility
      localStorage.setItem("customer_token", data.access_token);

      // Write token to cookies
      document.cookie = `customer_token=${data.access_token}; path=/; max-age=31536000; SameSite=Lax`;
      if (typeof window !== 'undefined' && window.location.hostname.includes('.') && !window.location.hostname.includes('localhost') && !/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(window.location.hostname)) {
        const rootDomain = window.location.hostname.split('.').slice(-2).join('.');
        document.cookie = `customer_token=${data.access_token}; path=/; max-age=31536000; SameSite=Lax; domain=.${rootDomain}`;
      }

      onSuccess(data.access_token);
      onClose();
    } catch (err: any) {
      setError(err.message || "Invalid or expired verification code.");
      setOtp("");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (otp.length === 6) {
      handleVerifyOtp();
    }
  }, [otp]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className="relative w-full max-w-md bg-white dark:bg-zinc-950 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-2xl p-6 md:p-8"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-200 p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-all"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center mb-6">

          <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            {step === 1 ? "Customer Login" : "Enter Verification Code"}
          </h3>
          <p className="text-sm text-zinc-500 mt-1.5 max-w-[280px] mx-auto">
            {step === 1
              ? "Sign in or create an account with your email to continue."
              : `We sent a 6-digit code to ${email}`}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.form
              key="email-form"
              onSubmit={handleSendOtp}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.15 }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label className="text-sm text-zinc-500 dark:text-zinc-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-4/7 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full mt-2 pl-9 pr-4 py-2.5 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-xl text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-800 focus:border-transparent text-sm transition-all"
                  />
                </div>
              </div>

              {error && (
                <div className="p-3 text-xs text-red-500 bg-red-500/5 border border-red-500/10 rounded-lg font-medium leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || !email}
                className="w-full py-2.5 bg-zinc-950 dark:bg-zinc-200 hover:bg-zinc-850 dark:hover:bg-zinc-100 text-zinc-200 dark:text-zinc-950 font-semibold rounded-lg text-sm transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Send Code"}
              </button>

              <div className="relative flex items-center justify-center my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-zinc-200 dark:border-zinc-800"></div>
                </div>
                <span className="relative px-3 text-[10px] text-zinc-400 bg-white dark:bg-zinc-950 uppercase font-medium">Or continue with</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window === "undefined") return;
                    const pathParts = window.location.pathname.split("/").filter(Boolean);
                    const locales = ["en", "ar", "de", "es", "fr", "id", "nl", "pt-BR", "sv", "th", "zh-CN", "zh-HK"];
                    const locale = locales.includes(pathParts[0]) ? pathParts[0] : "en";
                    const callbackUrl = `${window.location.origin}/${locale}/auth/callback`;
                    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
                    window.location.href = `${backendUrl}/auth/google?redirect_to=${encodeURIComponent(callbackUrl)}`;
                  }}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-55/40 dark:hover:bg-zinc-900 transition-all text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                  </svg>
                  Google
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window === "undefined") return;
                    const pathParts = window.location.pathname.split("/").filter(Boolean);
                    const locales = ["en", "ar", "de", "es", "fr", "id", "nl", "pt-BR", "sv", "th", "zh-CN", "zh-HK"];
                    const locale = locales.includes(pathParts[0]) ? pathParts[0] : "en";
                    const callbackUrl = `${window.location.origin}/${locale}/auth/callback`;
                    const backendUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
                    window.location.href = `${backendUrl}/auth/github?redirect_to=${encodeURIComponent(callbackUrl)}`;
                  }}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 border border-zinc-200 dark:border-zinc-800 rounded-xl hover:bg-zinc-55/40 dark:hover:bg-zinc-900 transition-all text-xs font-semibold text-zinc-700 dark:text-zinc-300"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
                  </svg>
                  GitHub
                </button>
              </div>
            </motion.form>
          ) : (
            <motion.form
              key="otp-form"
              onSubmit={handleVerifyOtp}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="space-y-5"
            >
              <div className="space-y-3 relative">
                <label className="block text-xs font-semibold text-center text-zinc-500 dark:text-zinc-400">
                  Verification Code
                </label>
                <div className="relative w-full py-1">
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
                  <div className="flex justify-between gap-2">
                    {[...Array(6)].map((_, i) => {
                      const char = otp[i] || "";
                      const isFocused = i === otp.length;
                      return (
                        <div
                          key={i}
                          className={`flex h-12 w-10 sm:w-12 items-center justify-center text-lg font-bold rounded-lg border transition-all ${isFocused
                            ? "border-zinc-800 dark:border-zinc-200 ring-2 ring-zinc-100 dark:ring-zinc-900"
                            : "border-zinc-200 bg-white dark:border-zinc-800/50 dark:bg-zinc-900/30"
                            }`}
                        >
                          {char}
                          {isFocused && !loading && (
                            <span className="animate-caret-blink h-5 w-px bg-zinc-800 dark:bg-zinc-200" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {error && (
                <div className="p-3 text-xs text-red-500 bg-red-500/5 border border-red-500/10 rounded-lg font-medium leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || otp.length < 6}
                className="w-full py-2.5 bg-zinc-950 dark:bg-zinc-200 hover:bg-zinc-850 dark:hover:bg-zinc-100 text-zinc-200 dark:text-zinc-950 font-semibold rounded-xl text-sm transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify & Continue"}
              </button>

              <div className="flex flex-col items-center gap-2 text-xs text-zinc-500">
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={resendTimer > 0 || loading}
                  className="hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors disabled:opacity-50"
                >
                  Resend Code {resendTimer > 0 && `(${resendTimer}s)`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setOtp("");
                    setError("");
                  }}
                  disabled={loading}
                  className="hover:text-zinc-850 dark:hover:text-zinc-300 transition-colors text-zinc-400"
                >
                  Change Email
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
