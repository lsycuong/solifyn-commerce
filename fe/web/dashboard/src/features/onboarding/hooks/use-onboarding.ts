import { useState, useEffect, FormEvent, ReactNode } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { useTheme } from "next-themes";
import { apiFetch } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import type { CountryRaw, CountryOption, OnboardingForm } from "../types";

export function useOnboarding(initialCountries: CountryRaw[]) {
  const t = useTranslations("Onboarding");
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { refreshUser } = useUser();

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState<OnboardingForm>({
    businessType: "BUSINESS",
    storeName: "",
    websiteUrl: "",
    category: "SaaS/AI or Digital products",
    location: "",
    referralSource: "",
    onboardingNote: "",
  });

  const [countries, setCountries] = useState<CountryOption[]>([]);

  // Format initial countries list
  useEffect(() => {
    if (initialCountries.length > 0) {
      const formatted = initialCountries.map((c) => ({
        value: c.name.common,
        searchLabel: c.name.common,
        label: c.name.common,
      }));
      setCountries(formatted);
    } else {
      // Offline fallback
      setCountries([
        { value: "Vietnam", searchLabel: "Vietnam", label: "Vietnam" },
        { value: "United States", searchLabel: "United States", label: "United States" },
        { value: "Singapore", searchLabel: "Singapore", label: "Singapore" },
      ]);
    }
  }, [initialCountries]);

  // Forensic Debugging: Check for token presence
  useEffect(() => {
    setMounted(true);
    if (typeof window !== "undefined") {
      const isLive = localStorage.getItem("solifyn_is_live") !== "false";
      const token = localStorage.getItem(isLive ? "solifyn_token_live" : "solifyn_token_test");
      if (!token) {
        const timer = setTimeout(() => {
          const isLiveRecheck = localStorage.getItem("solifyn_is_live") !== "false";
          const recheckToken = localStorage.getItem(isLiveRecheck ? "solifyn_token_live" : "solifyn_token_test");
          if (!recheckToken) {
            router.push("/signin");
          }
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [router]);

  const handleThemeToggle = (e: FormEvent) => {
    e.preventDefault();
    const isToDark = theme === "light";
    const newTheme = isToDark ? "dark" : "light";
    if (!document.startViewTransition) {
      setTheme(newTheme);
      return;
    }
    const transitionClass = isToDark ? 'theme-transition-to-dark' : 'theme-transition-to-light';
    document.documentElement.classList.add(transitionClass);
    const transition = document.startViewTransition(() => setTheme(newTheme));
    transition.finished.finally(() => document.documentElement.classList.remove(transitionClass));
  };

  const handleLogout = async () => {
    try {
      const liveUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';
      const testUrl = process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001';

      await Promise.allSettled([
        fetch(`${liveUrl}/auth/logout`, { method: 'POST', credentials: 'include' }),
        fetch(`${testUrl}/auth/logout`, { method: 'POST', credentials: 'include' })
      ]);
    } catch { }

    document.cookie = "solifyn_token_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "solifyn_token_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "solifyn_active_business_id_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    document.cookie = "solifyn_active_business_id_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
    localStorage.removeItem('solifyn_token_live');
    localStorage.removeItem('solifyn_token_test');
    localStorage.removeItem('solifyn_active_business_id_live');
    localStorage.removeItem('solifyn_active_business_id_test');
    window.location.href = `/signin`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    const RESTRICTED_COUNTRIES = [
      "Afghanistan", "Belarus", "Central African Republic", "Cuba",
      "Democratic Republic of the Congo", "Eritrea", "Iran", "Iraq",
      "Myanmar", "North Korea", "Russia", "Somalia", "Sudan", "Syria",
      "Venezuela", "Yemen"
    ];

    if (RESTRICTED_COUNTRIES.some(c => c.toLowerCase() === form.location.trim().toLowerCase())) {
      setError(t("countryNotSupported"));
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const subdomain = form.storeName.toLowerCase().replace(/[^a-z0-9]/g, "-");
      const onboardingBody = {
        ...form,
        subdomain,
      };

      // Retrieve environment tokens from cookies
      const getCookie = (name: string) => {
        if (typeof document === 'undefined') return undefined;
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop()?.split(';').shift();
        return undefined;
      };

      const liveToken = getCookie("solifyn_token_live");
      const testToken = getCookie("solifyn_token_test");

      const liveBaseUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';
      const testBaseUrl = process.env.NEXT_PUBLIC_API_URL_TEST || 'http://localhost:8001';

      // Perform concurrent dual-onboarding requests to keep both environments synchronized
      const requests: Promise<any>[] = [];

      if (liveToken) {
        requests.push(
          apiFetch("/auth/onboarding", {
            method: "PATCH",
            body: onboardingBody,
            baseUrl: liveBaseUrl,
            headers: { Authorization: `Bearer ${liveToken}` },
          })
        );
      }

      if (testToken) {
        requests.push(
          apiFetch("/auth/onboarding", {
            method: "PATCH",
            body: onboardingBody,
            baseUrl: testBaseUrl,
            headers: { Authorization: `Bearer ${testToken}` },
          })
        );
      }

      // If no environment-specific token is found, fall back to default apiFetch
      if (requests.length === 0) {
        requests.push(
          apiFetch("/auth/onboarding", {
            method: "PATCH",
            body: onboardingBody,
          })
        );
      }

      await Promise.all(requests);

      try {
        // Save onboarding step in sessionStorage to bypass redirect guard
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('onboarding_step', 'product');
        }
        await refreshUser();
        setStep('product');
      } catch (e) {
        console.error("Failed to refresh user profile:", e);
        // Fallback fallback to home if refresh fails catastrophically
        window.location.href = "/";
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg || t("onboardingFailed"));
    } finally {
      setLoading(false);
    }
  };

  const [step, setStep] = useState<'business' | 'product'>('business');
  const [productForm, setProductForm] = useState({
    name: "",
    price: "",
    pricingType: "one_time",
    description: "",
  });
  const [productBillingPeriod, setProductBillingPeriod] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');

  const handleProductSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!productForm.name.trim() || !productForm.price) return;

    setLoading(true);
    setError(null);

    try {
      const priceNum = parseFloat(productForm.price);
      if (isNaN(priceNum) || priceNum < 0) {
        throw new Error("Invalid product price");
      }

      let billingPeriod: number | undefined = undefined;
      if (productForm.pricingType === "renewal") {
        if (productBillingPeriod === "weekly") {
          billingPeriod = 7;
        } else if (productBillingPeriod === "yearly") {
          billingPeriod = 365;
        } else {
          billingPeriod = 30;
        }
      }

      // Create product
      const product = await apiFetch("/products", {
        method: "POST",
        body: {
          name: productForm.name.trim(),
          price: priceNum,
          currency: "USD",
          taxCategory: "digital_products",
          pricingType: productForm.pricingType,
          billingPeriod,
          description: productForm.description.trim() || undefined,
        },
      });

      if (!product || !product.id) {
        throw new Error("Failed to create product");
      }

      // Complete onboarding and redirect to products page
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('onboarding_step');
        window.location.href = `/products?shareProductId=${product.id}`;
      }
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      setError(errorMsg || "Failed to create product and checkout link");
    } finally {
      setLoading(false);
    }
  };

  const isFormValid =
    form.storeName.trim() !== "" &&
    form.location.trim() !== "" &&
    form.referralSource.trim() !== "";

  return {
    form,
    setForm,
    loading,
    error,
    countries,
    mounted,
    theme,
    handleThemeToggle,
    handleLogout,
    handleSubmit,
    isFormValid,
    step,
    setStep,
    productForm,
    setProductForm,
    productBillingPeriod,
    setProductBillingPeriod,
    handleProductSubmit,
  };
}
