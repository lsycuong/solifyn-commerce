import React, { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useUser } from "@/context/UserContext";
import { toast } from "sonner";
import { useTheme } from "next-themes";
import type { CountryRaw } from "@/features/onboarding/types";
import type { CreateBusinessPayload } from "../types";
import { createBusiness, sendOtp, verifyOtp } from "../services/wizard";
import { apiFetch, getActiveSession } from "@/lib/api";

interface ViewTransition {
  finished: Promise<void>;
}

interface DocumentWithTransition {
  startViewTransition?: (callback: () => void) => ViewTransition;
}

export function useNewBusinessWizard(initialCountries?: CountryRaw[], referredByCode?: string) {
  const router = useRouter();
  const t = useTranslations("NewBusinessWizard");
  const { theme, setTheme } = useTheme();
  const { user, loading, setActiveBusiness, refreshUser } = useUser();

  // Step state (1: Business details, 2: Inline authentication for guests)
  const [step, setStep] = useState(1);
  const [mounted, setMounted] = useState(false);

  // Form inputs
  const [title, setTitle] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [country, setCountry] = useState("");
  const [category, setCategory] = useState("SaaS/AI or Digital products");
  const [submitting, setSubmitting] = useState(false);

  const categories = ["SaaS/AI or Digital products", "Physical products", "Service", "Edtech", "Gaming", "Others"];

  // Format countries using useMemo to avoid setState in useEffect cascading renders
  const countries = useMemo(() => {
    if (initialCountries && initialCountries.length > 0) {
      return initialCountries
        .map((c) => ({
          value: c.name.common,
          searchLabel: c.name.common,
          label: (
            React.createElement("div", { className: "flex items-center gap-2" },
              React.createElement("img", { 
                src: c.flags.svg, 
                alt: c.name.common, 
                className: "w-4.5 h-3 object-cover rounded-[2px]" 
              }),
              React.createElement("span", { className: "truncate" }, c.name.common)
            )
          ),
        }))
        .sort((a, b) => a.searchLabel.localeCompare(b.searchLabel));
    } else {
      const defaultCountries = [
        { name: "Vietnam", flag: "https://flagcdn.com/vn.svg" },
        { name: "United States", flag: "https://flagcdn.com/us.svg" },
        { name: "Singapore", flag: "https://flagcdn.com/sg.svg" }
      ];
      return defaultCountries.map(c => ({
        value: c.name,
        searchLabel: c.name,
        label: (
          React.createElement("div", { className: "flex items-center gap-2" },
            React.createElement("img", { 
              src: c.flag, 
              alt: c.name, 
              className: "w-4.5 h-3 object-cover rounded-[2px]" 
            }),
            React.createElement("span", null, c.name)
          )
        )
      }));
    }
  }, [initialCountries]);

  // Track if business creation failed due to duplicate name after successful OTP auth
  const [titleError, setTitleError] = useState<string | null>(null);
  const [countryError, setCountryError] = useState<string | null>(null);
  const [isPostAuthRetry, setIsPostAuthRetry] = useState(false);

  // Guest Auth inputs
  const [authEmail, setAuthEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const otpInputRef = useRef<HTMLInputElement>(null);

  // OTP Countdown timer
  useEffect(() => {
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [resendTimer]);

  // Async state update via timeout to satisfy react-hooks/set-state-in-effect rule
  useEffect(() => {
    const timer = setTimeout(() => setMounted(true), 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (referredByCode) {
      console.log(`[useNewBusinessWizard] Tracking partner click: ${referredByCode}`);
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
      fetch(`${apiUrl}/public/referral/partner/click`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ partnerCode: referredByCode }),
      })
        .then((res) => res.json())
        .then((data) => console.log('[useNewBusinessWizard] Tracked partner click:', data))
        .catch((err) => console.error('[useNewBusinessWizard] Click tracking failed:', err));
    }
  }, [referredByCode]);

  const handleThemeToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    const isToDark = theme === "light";
    const newTheme = isToDark ? "dark" : "light";
    
    // View transitions compatibility
    const doc = document as unknown as DocumentWithTransition;
    if (!doc.startViewTransition) {
      setTheme(newTheme);
      return;
    }
    const transitionClass = isToDark ? 'theme-transition-to-dark' : 'theme-transition-to-light';
    document.documentElement.classList.add(transitionClass);
    const transition = doc.startViewTransition(() => setTheme(newTheme));
    transition.finished.finally(() => document.documentElement.classList.remove(transitionClass));
  };

  const isDuplicateNameError = (message: string) => {
    const msg = message.toLowerCase();
    return (
      msg.includes("same name") ||
      msg.includes("already created a company") ||
      msg.includes("duplicate") ||
      msg.includes("name already")
    );
  };

  const handleCreateBusinessDirectly = async (payload: CreateBusinessPayload) => {
    try {
      setSubmitting(true);
      const res = await createBusiness(payload);

      localStorage.removeItem("solifyn_temp_business:v1");
      setIsPostAuthRetry(false);
      setTitleError(null);
      toast.success(t("createSuccess", { title: res.title || payload.title }));

      if (res && (res.businessId || res.id)) {
        setActiveBusiness(String(res.businessId || res.id));
      }

      try {
        await refreshUser();
      } catch { }

      window.location.href = "/";
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      if (isDuplicateNameError(errorMsg)) {
        setIsPostAuthRetry(true);
        setStep(1);
        setTitleError(t("duplicateBusinessName"));
        setTimeout(() => {
          document.getElementById("title")?.focus();
        }, 200);
      } else {
        toast.error(errorMsg || t("createFailed"));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitStep1 = (e: React.FormEvent) => {
    e.preventDefault();
    setTitleError(null);
    setCountryError(null);

    const RESTRICTED_COUNTRIES = [
      "Afghanistan", "Belarus", "Central African Republic", "Cuba",
      "Democratic Republic of the Congo", "Eritrea", "Iran", "Iraq",
      "Myanmar", "North Korea", "Russia", "Somalia", "Sudan", "Syria",
      "Venezuela", "Yemen"
    ];

    if (RESTRICTED_COUNTRIES.some(c => c.toLowerCase() === country.trim().toLowerCase())) {
      setCountryError(t("countryNotSupported"));
      return;
    }

    const payload: CreateBusinessPayload = {
      title: title.trim(),
      websiteUrl: websiteUrl.trim() || undefined,
      country: country || undefined,
      category: category || undefined,
      referredByCode: referredByCode || undefined,
    };

    let hasError = false;
    if (!payload.title) {
      setTitleError(t("businessTitleRequired"));
      hasError = true;
    }

    if (!country.trim()) {
      setCountryError(t("countryRequired"));
      hasError = true;
    }

    if (hasError) {
      return;
    }

    localStorage.setItem("solifyn_temp_business:v1", JSON.stringify(payload));

    if (user || isPostAuthRetry) {
      handleCreateBusinessDirectly(payload);
    } else {
      setStep(2);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim()) {
      toast.error(t("invalidEmail"));
      return;
    }
    try {
      setAuthLoading(true);
      setAuthError("");
      await sendOtp({ email: authEmail.trim() });
      setOtpSent(true);
      setResendTimer(60);
      toast.success(t("otpSentSuccess"));
      setTimeout(() => otpInputRef.current?.focus(), 100);
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setAuthError(errorMsg || t("otpSentFailed"));
      toast.error(errorMsg || t("otpSentFailed"));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpCode.trim()) {
      toast.error(t("otpRequired"));
      return;
    }
    try {
      setAuthLoading(true);
      setAuthError("");
      // 1. Verify OTP on Live
      const data = await apiFetch("/auth/otp/verify", {
        method: "POST",
        body: { email: authEmail.trim(), code: otpCode.trim() },
        baseUrl: process.env.NEXT_PUBLIC_API_URL_LIVE,
      }) as any;

      // 2. Sync to Sandbox
      let sandboxToken = "";
      try {
        const sandboxData = await apiFetch("/auth/sync-login", {
          method: "POST",
          body: { liveToken: data.access_token },
          baseUrl: process.env.NEXT_PUBLIC_API_URL_TEST,
        }) as any;
        sandboxToken = sandboxData.access_token;
      } catch (err) {
        console.error("Failed to sync Wizard guest login to Sandbox:", err);
      }

      // Save token in cookies and local storage
      const expires = new Date(Date.now() + 30 * 864e5).toUTCString();
      const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `solifyn_token_live=${data.access_token}; expires=${expires}; path=/; SameSite=Lax${secure}`;
      localStorage.setItem("solifyn_token_live", data.access_token);

      if (sandboxToken) {
        document.cookie = `solifyn_token_test=${sandboxToken}; expires=${expires}; path=/; SameSite=Lax${secure}`;
        localStorage.setItem("solifyn_token_test", sandboxToken);
      }

      // Clear active business cookies
      document.cookie = "solifyn_active_business_id_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      document.cookie = "solifyn_active_business_id_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
      localStorage.removeItem("solifyn_active_business_id_live");
      localStorage.removeItem("solifyn_active_business_id_test");

      // Retrieve cached payload or build from state
      const cached = localStorage.getItem("solifyn_temp_business:v1");
      let payload: CreateBusinessPayload = {
        title: title.trim(),
        websiteUrl: websiteUrl.trim() || undefined,
        country: country || undefined,
        category: category || undefined,
        referredByCode: referredByCode || undefined,
      };
      if (cached) {
        try {
          payload = JSON.parse(cached) as CreateBusinessPayload;
        } catch { }
      }

      const res = await createBusiness(payload);

      localStorage.removeItem("solifyn_temp_business:v1");
      setIsPostAuthRetry(false);
      setTitleError(null);
      toast.success(t("createSuccess", { title: res.title || payload.title }));

      if (res && (res.businessId || res.id)) {
        setActiveBusiness(String(res.businessId || res.id));
      }

      try {
        await refreshUser();
      } catch { }

      window.location.href = "/";
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);

      if (isDuplicateNameError(errorMsg)) {
        setIsPostAuthRetry(true);
        setStep(1);
        setOtpCode("");
        setOtpSent(false);
        setTitleError(t("duplicateBusinessName"));
        setTimeout(() => {
          document.getElementById("title")?.focus();
        }, 200);
      } else {
        setAuthError(errorMsg || t("verificationFailed"));
        toast.error(errorMsg || t("verificationFailed"));
        setOtpCode("");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  return {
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
    setOtpSent,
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
  };
}
