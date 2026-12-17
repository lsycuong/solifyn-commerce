import { useState, useEffect, useRef, FormEvent } from "react";
import { apiFetch } from "@/lib/api";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import type { VerifyOtpResponse } from "../types";

export function useLogin() {
  const t = useTranslations("Auth");
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1); // 1: Email, 2: OTP
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [resendTimer, setResendTimer] = useState(0);
  const [lastSentEmail, setLastSentEmail] = useState("");

  const otpInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.get("error") === "locked") {
        setError(t("accountLocked"));
      }
    }
  }, [t]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [resendTimer]);

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    if (resendTimer > 0 && email === lastSentEmail) {
      setError(t("pleaseWaitResend").replace("{seconds}", String(resendTimer)));
      return;
    }
    setLoading(true);
    setError("");
    try {
      await apiFetch("/auth/otp/send", {
        method: "POST",
        body: { email },
        baseUrl: process.env.NEXT_PUBLIC_API_URL_LIVE,
      });
      setLastSentEmail(email);
      setStep(2);
      setResendTimer(60);
      setTimeout(() => otpInputRef.current?.focus(), 100);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      if (errorMsg.includes("ThrottlerException") || errorMsg.includes("Too Many Requests")) {
        setError(t("tooManyRequests"));
      } else {
        setError(errorMsg || t("sendOtpFailed"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // 1. Verify OTP on Live
      const liveData = (await apiFetch("/auth/otp/verify", {
        method: "POST",
        body: { email, code: otp },
        baseUrl: process.env.NEXT_PUBLIC_API_URL_LIVE,
      })) as VerifyOtpResponse;

      // 2. Sync to Sandbox
      let sandboxToken = "";
      try {
        const sandboxData = (await apiFetch("/auth/sync-login", {
          method: "POST",
          body: { liveToken: liveData.access_token },
          baseUrl: process.env.NEXT_PUBLIC_API_URL_TEST,
        })) as VerifyOtpResponse;
        sandboxToken = sandboxData.access_token;
      } catch (err) {
        console.error("Failed to sync login with sandbox server:", err);
      }

      const expires = new Date(Date.now() + 30 * 864e5).toUTCString();
      const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';

      // Save Live Token
      document.cookie = `solifyn_token_live=${liveData.access_token}; expires=${expires}; path=/; SameSite=Lax${secure}`;
      localStorage.setItem("solifyn_token_live", liveData.access_token);

      // Save Sandbox Token
      if (sandboxToken) {
        document.cookie = `solifyn_token_test=${sandboxToken}; expires=${expires}; path=/; SameSite=Lax${secure}`;
        localStorage.setItem("solifyn_token_test", sandboxToken);
      }

      // Clear active business IDs on both live and sandbox
      document.cookie = "solifyn_active_business_id_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "solifyn_active_business_id_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      localStorage.removeItem("solifyn_active_business_id_live");
      localStorage.removeItem("solifyn_active_business_id_test");

      if (liveData.user.isOnboarded) {
        window.location.href = "/";
      } else {
        window.location.href = "/onboarding";
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      if (errorMsg === "ACCOUNT_LOCKED") {
        setError(t("accountLocked"));
      } else if (errorMsg.includes("ThrottlerException") || errorMsg.includes("Too Many Requests")) {
        setError(t("tooManyRequests"));
      } else {
        setError(errorMsg || t("invalidOtp"));
      }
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

  return {
    email,
    setEmail,
    otp,
    setOtp,
    step,
    setStep,
    loading,
    error,
    resendTimer,
    otpInputRef,
    handleSendOtp,
    handleVerifyOtp,
  };
}
