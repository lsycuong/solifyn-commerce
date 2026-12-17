"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useUser } from "@/context/UserContext";
import { apiFetch } from "@/lib/api";
import {
  CheckCircle2, Circle, ArrowRight, ChevronDown,
  Sparkles, Compass, ExternalLink, Copy
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function SetupGuide() {
  const pathname = usePathname();
  const router = useRouter();
  const t = useTranslations("Onboarding");
  const { user, isLive, toggleLiveMode, activeBusinessId } = useUser();

  const [productsCount, setProductsCount] = useState(0);
  const [testProductsCount, setTestProductsCount] = useState(0);
  const [firstProductId, setFirstProductId] = useState<string | null>(null);
  const [sandboxPaymentsCount, setSandboxPaymentsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState<'open' | 'minimized'>('open');
  const [isLiveVerified, setIsLiveVerified] = useState(false);

  const activeBusiness = user?.businesses?.find((b: any) => b.id === activeBusinessId) as any;
  const isVerified = activeBusiness?.verified || false;

  const fetchStatus = async () => {
    if (!user || !activeBusinessId) return;
    try {
      const getCookieClient = (name: string) => {
        if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop()?.split(';').shift();
        return localStorage.getItem(name) || undefined;
      };

      const testToken = getCookieClient('solifyn_token_test') || getCookieClient('solifyn_token_live');
      const liveToken = getCookieClient('solifyn_token_live') || getCookieClient('solifyn_token_test');

      // 1. Fetch profiles in parallel to resolve correct business IDs
      const [liveUserData, testUserData] = await Promise.all([
        liveToken ? apiFetch("/auth/me", {
          baseUrl: process.env.NEXT_PUBLIC_API_URL_LIVE || 'https://api.solifyn.com',
          headers: { Authorization: `Bearer ${liveToken}` }
        }).catch(err => {
          console.warn("Failed to fetch live user profile in SetupGuide:", err);
          return null;
        }) : Promise.resolve(null),
        testToken ? apiFetch("/auth/me", {
          baseUrl: process.env.NEXT_PUBLIC_API_URL_TEST || 'https://sandbox-api.solifyn.com',
          headers: { Authorization: `Bearer ${testToken}` }
        }).catch(err => {
          console.warn("Failed to fetch test user profile in SetupGuide:", err);
          return null;
        }) : Promise.resolve(null)
      ]);

      // Resolve business ID for Live environment
      const resolvedLiveBizId = liveUserData?.activeBusinessId || 
        getCookieClient('solifyn_active_business_id_live') || 
        (liveUserData?.businesses && liveUserData.businesses.length > 0 ? liveUserData.businesses[0].id : activeBusinessId);

      // Resolve business ID for Sandbox/Test environment
      const resolvedTestBizId = testUserData?.activeBusinessId || 
        getCookieClient('solifyn_active_business_id_test') || 
        (testUserData?.businesses && testUserData.businesses.length > 0 ? testUserData.businesses[0].id : activeBusinessId);

      // 2. Fetch products and payments from both environments using correct business IDs
      const [liveProductsData, testProductsData, testPaymentsData] = await Promise.all([
        (liveToken && resolvedLiveBizId) ? apiFetch("/products", {
          baseUrl: process.env.NEXT_PUBLIC_API_URL_LIVE || 'https://api.solifyn.com',
          headers: {
            Authorization: `Bearer ${liveToken}`,
            'x-business-id': resolvedLiveBizId
          }
        }).catch(err => {
          console.warn("Failed to fetch live products in SetupGuide:", err);
          return [];
        }) : Promise.resolve([]),
        (testToken && resolvedTestBizId) ? apiFetch("/products", {
          baseUrl: process.env.NEXT_PUBLIC_API_URL_TEST || 'https://sandbox-api.solifyn.com',
          headers: {
            Authorization: `Bearer ${testToken}`,
            'x-business-id': resolvedTestBizId
          }
        }).catch(err => {
          console.warn("Failed to fetch test products in SetupGuide:", err);
          return [];
        }) : Promise.resolve([]),
        (testToken && resolvedTestBizId) ? apiFetch("/payments", {
          baseUrl: process.env.NEXT_PUBLIC_API_URL_TEST || 'https://sandbox-api.solifyn.com',
          headers: {
            Authorization: `Bearer ${testToken}`,
            'x-business-id': resolvedTestBizId
          }
        }).catch(err => {
          console.warn("Failed to fetch test payments in SetupGuide:", err);
          return [];
        }) : Promise.resolve([])
      ]);

      const liveProductsList = Array.isArray(liveProductsData) ? liveProductsData : (liveProductsData?.items || []);
      setProductsCount(liveProductsList.length);

      const testProductsList = Array.isArray(testProductsData) ? testProductsData : (testProductsData?.items || []);
      setTestProductsCount(testProductsList.length);
      if (testProductsList.length > 0) {
        setFirstProductId(testProductsList[0].id);
      } else {
        setFirstProductId(null);
      }

      const paymentsList = Array.isArray(testPaymentsData) ? testPaymentsData : (testPaymentsData?.items || []);
      // Filter sandbox payments: only keep payments belonging to the products in the business
      const testProductIds = new Set(testProductsList.map((p: any) => p.id));
      const validPayments = paymentsList.filter((p: any) => testProductIds.has(p.whopProductId) || testProductIds.has(p.productId));
      setSandboxPaymentsCount(validPayments.length);

      // Update live verification status
      if (liveUserData && resolvedLiveBizId) {
        const liveBusinesses = liveUserData.businesses || [];
        const liveBusiness = liveBusinesses.find((b: any) => b.id === resolvedLiveBizId);
        setIsLiveVerified(liveBusiness?.verified || false);
      } else {
        setIsLiveVerified(isVerified);
      }
    } catch (e) {
      console.error("SetupGuide failed to fetch stats:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && activeBusinessId) {
      fetchStatus();
    }
  }, [pathname, user, activeBusinessId]);

  useEffect(() => {
    setIsLiveVerified(isVerified);
  }, [isVerified]);

  useEffect(() => {
    const handleFocus = () => {
      if (user && activeBusinessId) {
        fetchStatus();
      }
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [user, activeBusinessId]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedState = localStorage.getItem("solifyn_setup_guide_state") as 'open' | 'minimized' | null;
      setState(savedState || "open");
    }
  }, []);

  const handleStateChange = (newState: 'open' | 'minimized') => {
    setState(newState);
    if (typeof window !== "undefined") {
      localStorage.setItem("solifyn_setup_guide_state", newState);
    }
  };

  if (!user || loading) return null;

  // Checklist items completion criteria
  const steps = [
    {
      id: "product",
      title: t("createProductStep"),
      description: t("createProductStepDesc"),
      completed: productsCount >= 2 || testProductsCount >= 2 || (productsCount + testProductsCount) >= 3,
      action: {
        label: t("createProductBtnText"),
        onClick: () => router.push("/products/create")
      }
    },
    {
      id: "sandbox_checkout",
      title: t("testSandboxCheckout"),
      description: t("testSandboxCheckoutDesc"),
      completed: sandboxPaymentsCount > 0,
      action: testProductsCount > 0 ? {
        label: t("runTestCheckout"),
        onClick: () => {
          if (isLive) {
            toggleLiveMode(false, `/products?shareProductId=${firstProductId}`);
          } else {
            router.push(`/products?shareProductId=${firstProductId}`);
          }
        },
        disabled: false
      } : {
        label: t("requiresProduct"),
        onClick: () => {
          if (isLive) {
            toggleLiveMode(false, "/products/create");
          } else {
            router.push("/products/create");
          }
        },
        disabled: true
      }
    },
    {
      id: "payout",
      title: t("setupPayoutStep"),
      description: t("setupPayoutStepDesc"),
      completed: isLiveVerified,
      action: {
        label: isLive ? t("setupPayoutBtnText") : t("switchToLiveBtnText"),
        onClick: () => {
          if (!isLive) {
            // Automatically toggles live mode and redirects
            toggleLiveMode(true, "/payouts");
          } else {
            router.push("/payouts");
          }
        },
        badge: !isLive ? t("liveModeRequiredBadge") : null
      }
    }
  ];

  const completedCount = steps.filter(s => s.completed).length;
  const progressPercent = Math.round((completedCount / steps.length) * 100);

  // Widget only disappears when all tasks are complete
  if (completedCount === steps.length) return null;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[45] font-sans antialiased">
      <AnimatePresence mode="wait">
        {state === "open" ? (
          <motion.div
            key="open"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="w-[calc(100vw-32px)] sm:w-[380px] bg-white/90 dark:bg-zinc-950/90 backdrop-blur-xl border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.35)] overflow-hidden"
          >
            {/* Header */}
            <div
              onClick={() => handleStateChange("minimized")} className="p-3 cursor-pointer transition-all hover:bg-zinc-50 dark:hover:bg-zinc-900/60 flex items-center justify-between border-b border-zinc-100 dark:border-zinc-900 ">
              <div className="flex items-center gap-2">
                <div>
                  <h4 className="text-zinc-900 font-medium dark:text-zinc-50 flex items-center gap-1.5">
                    {t("setupGuideTitle")}
                    <span className="px-1.5 py-0.5 text-xs rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                      {completedCount}/{steps.length}
                    </span>
                  </h4>
                </div>
              </div>
              <div className="flex items-center gap-1.5">

                <ChevronDown className="w-4 h-4" />
              </div>
            </div>

            {/* Progress Bar */}
            <div className="px-5 pt-4 pb-1">
              <div className="flex items-center justify-between text-zinc-500 dark:text-zinc-400 mb-1.5">
                <span>{t("setupProgressLabel")}</span>
                <span className="font-semibold text-zinc-900 dark:text-zinc-100">{progressPercent}%</span>
              </div>
              <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-900 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 dark:bg-emerald-400 transition-all duration-500 ease-out rounded-full"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Steps list */}
            <div className="p-4 space-y-4 max-h-[380px] overflow-y-auto">
              {steps.map((step) => (
                <div key={step.id} className="flex gap-3 items-start group">
                  <div className="mt-0.5 flex-shrink-0">
                    {step.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
                    ) : (
                      <Circle className="w-5 h-5 text-zinc-300 dark:text-zinc-700 group-hover:text-zinc-400 dark:group-hover:text-zinc-600 transition-colors" />
                    )}
                  </div>
                  <div className="space-y-1.5 flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className={cn(
                        " tracking-tight",
                        step.completed ? "text-zinc-500 line-through decoration-zinc-300 dark:decoration-zinc-800" : "text-zinc-800 dark:text-zinc-200"
                      )}>
                        {step.title}
                      </p>
                      {step.action?.badge && (
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400">
                          {step.action.badge}
                        </span>
                      )}
                    </div>
                    <p className={cn(
                      " leading-relaxed",
                      step.completed ? "text-zinc-400 dark:text-zinc-600" : "text-zinc-500 dark:text-zinc-400"
                    )}>
                      {step.description}
                    </p>

                    {!step.completed && step.action && (
                      <button
                        disabled={step.action.disabled}
                        onClick={step.action.disabled ? undefined : step.action.onClick}
                        className={cn(
                          "inline-flex items-center gap-1 text-xs py-1 px-2.5 rounded border transition-all",
                          step.action.disabled
                            ? "bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed"
                            : step.id === 'payout' && !isLive
                              ? "bg-zinc-900 dark:bg-zinc-50 border-transparent text-zinc-50 dark:text-zinc-950 hover:bg-zinc-800 dark:hover:bg-zinc-200 cursor-pointer"
                              : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-850 hover:border-zinc-300 dark:hover:border-zinc-700 cursor-pointer"
                        )}
                      >
                        <span>{step.action.label}</span>
                        {!step.action.disabled && <ArrowRight className="w-3 h-3" />}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer - Developer resource links */}
            <div className="p-3 border-t border-zinc-100 dark:border-zinc-900 text-zinc-400 dark:text-zinc-500 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <span>{t("stripeAlternative")}</span>
              </span>
              <div className="flex items-center gap-3">
                <a
                  href="https://docs.solifyn.com"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-zinc-700 dark:hover:text-zinc-300 transition-colors flex items-center gap-0.5"
                >
                  {t("docsLabel")} <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.button
            key="minimized"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => handleStateChange("open")}
            className="flex items-center gap-2 px-3 py-2 bg-zinc-950 dark:bg-white text-zinc-100 dark:text-zinc-950 rounded-full shadow-lg hover:shadow-xl border border-zinc-800 dark:border-zinc-200 group cursor-pointer"
          >
            <span className="">
              {t("setupGuideTitle")}
              <span className="ml-1.5 opacity-80 font-normal">
                ({completedCount}/{steps.length})
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
