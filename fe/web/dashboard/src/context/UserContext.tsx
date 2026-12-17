"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { apiFetch } from "@/lib/api";
import { toast } from "sonner";

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string;
  businessAvatarUrl: string;
  storeName: string;
  defaultCurrency: string;
  id: string;
  businesses?: { id: string; title: string; logoUrl: string; verified?: boolean; ownerUserId?: string }[];
  whopId?: string;
  whopApiKey?: string;
  dodoKeyError?: string | null;
  notifyOnSuccess?: boolean;
  sendLicenseKeyEmail?: boolean;
  sendDigitalFileEmail?: boolean;
  notifyOnSubscriptionPlanChanged?: boolean;
  notifyOnSubscriptionSetToCancel?: boolean;
  notifyOnSubscriptionCancelled?: boolean;
  notifyOnRefundSuccessful?: boolean;
  notifyOnPaymentFailed?: boolean;
  notifyOnSubscriptionRenewalFailed?: boolean;
  notifyOnSubscriptionTrialEnding?: boolean;
  notifyOnSubscriptionPaused?: boolean;
  isLive?: boolean;
  role?: string;
  plan?: string;
  applicationFeePercent?: number;
  applicationFeeFlat?: number;
  isOnboarded?: boolean;
}

interface UserContextType {
  user: UserProfile | null;
  loading: boolean;
  isLive: boolean;
  activeBusinessId: string | null;
  refreshUser: (shouldSync?: boolean) => Promise<void>;
  updateUser: (data: Partial<UserProfile>) => void;
  toggleLiveMode: (live: boolean, redirectPath?: string) => void;
  setActiveBusiness: (id: string | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

// Cookie Helper
const setCookie = (name: string, value: string, days = 30) => {
  let expires = new Date(Date.now() + days * 864e5).toUTCString();

  if ((name === 'solifyn_token_live' || name === 'solifyn_token_test') && value) {
    try {
      const parts = value.split('.');
      if (parts.length === 3) {
        let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        while (base64.length % 4) {
          base64 += '=';
        }
        const payload = JSON.parse(atob(base64));
        if (payload && typeof payload.exp === 'number') {
          expires = new Date(payload.exp * 1000).toUTCString();
        }
      }
    } catch (e) {
      console.warn("Failed to parse JWT token expiry:", e);
    }
  }

  const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax${secure}`;

  // Sync with localStorage for client-side fallback consistency
  if (typeof window !== 'undefined') {
    localStorage.setItem(name, value);
  }
};

const getCookie = (name: string) => {
  if (typeof document === 'undefined') return undefined;
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop()?.split(';').shift();

  // Fallback to localStorage for compatibility during transition
  if (typeof window !== 'undefined') {
    return localStorage.getItem(name) || undefined;
  }
  return undefined;
};

const removeCookie = (name: string) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
};

const getActiveToken = () => {
  const isLive = getCookie('solifyn_is_live') !== 'false';
  return getCookie(isLive ? 'solifyn_token_live' : 'solifyn_token_test');
};

const getActiveBusinessIdCookie = () => {
  const isLive = getCookie('solifyn_is_live') !== 'false';
  return getCookie(isLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test');
};

const setActiveBusinessIdCookie = (id: string) => {
  const isLive = getCookie('solifyn_is_live') !== 'false';
  setCookie(isLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test', id);
};

const removeActiveBusinessIdCookie = () => {
  const isLive = getCookie('solifyn_is_live') !== 'false';
  removeCookie(isLive ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test');
  if (typeof window !== 'undefined') {
    localStorage.removeItem('solifyn_active_business_id_live');
    localStorage.removeItem('solifyn_active_business_id_test');
  }
};

const removeAllTokensAndBusinessIds = () => {
  removeCookie('solifyn_token_live');
  removeCookie('solifyn_token_test');
  removeCookie('solifyn_active_business_id_live');
  removeCookie('solifyn_active_business_id_test');
  if (typeof window !== 'undefined') {
    localStorage.removeItem('solifyn_token_live');
    localStorage.removeItem('solifyn_token_test');
    localStorage.removeItem('solifyn_active_business_id_live');
    localStorage.removeItem('solifyn_active_business_id_test');
  }
};

export function UserProvider({
  children,
  initialUser = null,
  initialIsLive = true,
  initialActiveBusinessId = null
}: {
  children: React.ReactNode,
  initialUser?: UserProfile | null,
  initialIsLive?: boolean,
  initialActiveBusinessId?: string | null
}) {
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [loading, setLoading] = useState(initialUser ? false : true);

  const [isLive, setIsLive] = useState<boolean>(initialIsLive);

  const [activeBusinessId, setActiveBusinessId] = useState<string | null>(initialActiveBusinessId);
  const [isBusinessDeletedOnWhop, setIsBusinessDeletedOnWhop] = useState(false);

  const fullPathname = usePathname();
  const locale = useLocale();
  const pathname = fullPathname.replace(new RegExp(`^/${locale}(?=/|$)`), "") || "/";

  // Pages where we skip refreshUser to avoid unnecessary API call on public auth flows.
  // NOTE: /onboarding is intentionally excluded so the guard can redirect fully-onboarded users.
  const isAuthPage = pathname.startsWith("/signin") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/auth/") ||
    pathname === "/auth";

  // Fast client-side redirect for authenticated users on login/register/signup.
  // This is the client-side backup to the middleware guard.
  // IMPORTANT: Also clears stale React state when SSR has deleted the cookie (e.g., after 401 → redirect /signup).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = getActiveToken();
    const isAuthLike = pathname.startsWith("/signin") || pathname.startsWith("/signup") || pathname.startsWith("/register");
    if (isAuthLike && !token) {
      // Cookie was wiped (e.g. SSR 401 redirect) — clear stale in-memory state so the route guard doesn't bounce back
      setUser(null);
      setActiveBusinessId(null);
      setLoading(false);
    }
  }, [pathname]);

  const refreshUser = useCallback(async (shouldSync = false) => {
    const token = getActiveToken();
    if (!token) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const userData = await apiFetch("/auth/me");
      setUser({
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        email: userData.email || "",
        avatarUrl: userData.avatarUrl || "",
        businessAvatarUrl: userData.businessAvatarUrl || "",
        storeName: userData.storeName || "",
        defaultCurrency: userData.defaultCurrency || "USD",
        id: userData.id || "",
        businesses: userData.businesses || [],
        whopId: userData.whopId || "",
        whopApiKey: userData.whopApiKey || "",
        dodoKeyError: userData.dodoKeyError || null,
        plan: userData.plan || "STARTER",
        applicationFeePercent: userData.applicationFeePercent ?? 0.0300,
        applicationFeeFlat: userData.applicationFeeFlat ?? 0.15,
        isOnboarded: userData.isOnboarded || false,
        notifyOnSuccess: userData.notifyOnSuccess ?? true,
        sendLicenseKeyEmail: userData.sendLicenseKeyEmail ?? true,
        sendDigitalFileEmail: userData.sendDigitalFileEmail ?? true,
        notifyOnSubscriptionPlanChanged: userData.notifyOnSubscriptionPlanChanged ?? true,
        notifyOnSubscriptionSetToCancel: userData.notifyOnSubscriptionSetToCancel ?? true,
        notifyOnSubscriptionCancelled: userData.notifyOnSubscriptionCancelled ?? true,
        notifyOnRefundSuccessful: userData.notifyOnRefundSuccessful ?? true,
        notifyOnPaymentFailed: userData.notifyOnPaymentFailed ?? true,
        notifyOnSubscriptionRenewalFailed: userData.notifyOnSubscriptionRenewalFailed ?? true,
        notifyOnSubscriptionTrialEnding: userData.notifyOnSubscriptionTrialEnding ?? true,
        notifyOnSubscriptionPaused: userData.notifyOnSubscriptionPaused ?? true,
      });
      setIsBusinessDeletedOnWhop(false);

      const currentActiveId = getActiveBusinessIdCookie();
      const resolvedActiveId = userData.activeBusinessId;

      if (resolvedActiveId) {
        if (currentActiveId !== resolvedActiveId) {
          console.log(`[UserContext] Active business ID desync. Updating cookie to resolved business: ${resolvedActiveId}`);
          setActiveBusinessIdCookie(resolvedActiveId);
          setActiveBusinessId(resolvedActiveId);
        } else if (activeBusinessId !== resolvedActiveId) {
          setActiveBusinessId(resolvedActiveId);
        }
      } else {
        // No active business ID resolved by the backend (e.g. user has no businesses left)
        if (currentActiveId) {
          removeActiveBusinessIdCookie();
        }
        setActiveBusinessId(null);
      }
    } catch (error: any) {
      if (token) console.error("Failed to fetch user profile:", error);
      setUser(null);

      const isLocked = error && (error.message === 'ACCOUNT_LOCKED' || error.message?.includes('ACCOUNT_LOCKED'));
      if (token && isLocked) {
        removeAllTokensAndBusinessIds();
        if (typeof window !== 'undefined') {
          apiFetch("/auth/logout", { method: "POST" }).catch(() => { });
          window.location.href = "/signin?error=locked";
        }
        return;
      }

      // If token is stale/invalid, clear cookies and redirect to signup page
      const isUnauthorized = error && (
        error.status === 401 ||
        error.message?.includes("Unauthorized") ||
        error.message?.includes("Invalid Bearer Token") ||
        error.message?.includes("API request failed")
      );
      if (token && isUnauthorized) {
        removeAllTokensAndBusinessIds();
        if (typeof window !== 'undefined') {
          // Clear HttpOnly cookie on backend
          apiFetch("/auth/logout", { method: "POST" }).catch(() => { });
          window.location.href = "/signin";
        }
      }
    } finally {
      setLoading(false);
    }
  }, [activeBusinessId]);

  const updateUser = useCallback((data: Partial<UserProfile>) => {
    setUser((prev) => (prev ? { ...prev, ...data } : (data as UserProfile)));
  }, []);

  const toggleLiveMode = useCallback((live: boolean, redirectPath?: string) => {
    setCookie('solifyn_is_live', String(live));
    setIsLive(live);

    // Read the active business ID for the new mode and update state
    const newActiveId = getCookie(live ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test') || null;
    setActiveBusinessId(newActiveId);

    if (redirectPath) {
      window.location.href = redirectPath;
    } else {
      window.location.reload();
    }
  }, []);

  const setActiveBusiness = useCallback((id: string | null) => {
    if (id) {
      setActiveBusinessIdCookie(id);
    } else {
      removeActiveBusinessIdCookie();
    }
    setActiveBusinessId(id);
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const live = getCookie('solifyn_is_live') !== 'false';
      let cookieActiveId = getCookie(live ? 'solifyn_active_business_id_live' : 'solifyn_active_business_id_test') || null;

      if (!cookieActiveId && user?.businesses && user.businesses.length > 0) {
        const fallbackBizId = user.businesses[0].id;
        setActiveBusinessIdCookie(fallbackBizId);
        cookieActiveId = fallbackBizId;
      }

      setActiveBusinessId(cookieActiveId);
    }
  }, [isLive, user]);

  useEffect(() => {
    if (!isAuthPage) {
      if (!initialUser) {
        refreshUser(true);
      } else {
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, [refreshUser, isAuthPage, initialUser]);

  useEffect(() => {
    const handleActiveBusinessError = () => {
      console.warn("[UserContext] Captured active-business-error. Refreshing user context for self-healing...");
      refreshUser(true);
    };

    const handleWhopDeletedBusinessError = () => {
      console.warn("[UserContext] Captured whop-deleted-business-error. Displaying switch business overlay...");
      setIsBusinessDeletedOnWhop(true);
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('active-business-error', handleActiveBusinessError);
      window.addEventListener('whop-deleted-business-error', handleWhopDeletedBusinessError);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('active-business-error', handleActiveBusinessError);
        window.removeEventListener('whop-deleted-business-error', handleWhopDeletedBusinessError);
      }
    };
  }, [refreshUser]);

  // ─── Global Route Guard ──────────────────────────────────────────────────
  useEffect(() => {
    if (loading || typeof window === "undefined") return;

    const isAllowedPage =
      pathname.startsWith("/signin") ||
      pathname.startsWith("/register") ||
      pathname.startsWith("/signup") ||
      pathname.startsWith("/onboarding") ||
      pathname.startsWith("/auth/") ||
      pathname.startsWith("/checkout") ||
      pathname.startsWith("/customer-portal/") ||
      pathname.startsWith("/download/") ||
      pathname.startsWith("/new") ||
      pathname.endsWith("/print") ||
      pathname === "/auth";

    if (!user) {
      if (!isAllowedPage) {
        window.location.href = "/signin";
      }
      return;
    }

    const hasBusinesses = user.businesses && user.businesses.length > 0;

    // Rule 1: Authenticated user on /signin, /signup or /register → push to dashboard.
    // GUARD: Re-check the actual cookie — SSR may have deleted it after a 401, leaving stale
    // React state in memory. Without this check we'd create an infinite loop:
    //   SSR 401 → redirect /signin (cookie deleted) → client sees user≠null → back to / → loop.
    if (pathname.startsWith("/signin") || pathname.startsWith("/signup") || pathname.startsWith("/register")) {
      const hasToken = !!getActiveToken();
      if (!hasToken) {
        // Cookie is gone — clear stale state and stay on the auth page
        removeAllTokensAndBusinessIds();
        setUser(null);
        setActiveBusinessId(null);
        return;
      }
      window.location.href = "/";
      return;
    }

    // Rule 2: Fully onboarded user with businesses on /onboarding → push to dashboard
    const isCreatingFirstProduct = typeof window !== 'undefined' && sessionStorage.getItem('onboarding_step') === 'product';
    if (pathname.startsWith("/onboarding") && user.isOnboarded && hasBusinesses && !isCreatingFirstProduct) {
      window.location.href = "/";
      return;
    }

    // Rule 3: Inconsistent state — isOnboarded=true but no businesses exist.
    // Backend state is incorrect; force user back to onboarding.
    if (user.isOnboarded && !hasBusinesses) {
      // If not already heading to onboarding/new, redirect there
      if (!pathname.startsWith("/onboarding") && !pathname.startsWith("/new")) {
        window.location.href = "/onboarding";
      }
      return;
    }

    // Rule 4: Non-onboarded / no-business user trying to access dashboard pages
    const needsOnboarding = !user.isOnboarded || !hasBusinesses;

    if (needsOnboarding && !isAllowedPage) {
      window.location.href = "/onboarding";
    }
  }, [user, loading, pathname]);

  // Automatic pending business creation after register/signin
  useEffect(() => {
    if (user && typeof window !== "undefined") {
      const tempBusiness = localStorage.getItem("solifyn_temp_business:v1");
      if (tempBusiness) {
        try {
          const parsed = JSON.parse(tempBusiness);
          localStorage.removeItem("solifyn_temp_business:v1"); // remove immediately to prevent loop

          apiFetch("/user/full-business", {
            method: "POST",
            body: parsed,
          })
            .then((res: any) => {
              if (res && res.id) {
                toast.success(`Business "${res.title}" created successfully!`);
                setActiveBusiness(res.id);
                window.location.href = "/";
              }
            })
            .catch((err) => {
              console.error("Failed to automatically create pending business:", err);
              toast.error(err.message || "Failed to auto-create business after registration");
            });
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, [user, setActiveBusiness]);

  const value = React.useMemo(() => ({
    user,
    loading,
    isLive,
    activeBusinessId,
    refreshUser,
    updateUser,
    toggleLiveMode,
    setActiveBusiness
  }), [user, loading, isLive, activeBusinessId, refreshUser, updateUser, toggleLiveMode, setActiveBusiness]);

  return (
    <UserContext.Provider value={value}>
      {isBusinessDeletedOnWhop ? (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-zinc-950 p-4">
          <div className="w-full max-w-md bg-[#0c0c0e]/90 border border-zinc-800 rounded-2xl p-8 shadow-2xl backdrop-blur-xl space-y-6 text-center animate-in fade-in duration-200">
            <div className="mx-auto w-12 h-12 rounded-full bg-red-950/30 border border-red-500/30 flex items-center justify-center text-red-500">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
              </svg>
            </div>

            <div className="space-y-2">
              <h2 className="text-xl font-bold text-zinc-100 tracking-tight">Business Deleted on Whop</h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                The business you are currently trying to access has been deleted directly from Whop's dashboard.
              </p>
            </div>

            {user?.businesses && user.businesses.filter(b => b.id !== activeBusinessId).length > 0 && (
              <div className="space-y-3 pt-2">
                <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider text-left">Switch Business</p>
                <div className="max-h-[160px] overflow-y-auto border border-zinc-800 rounded-xl divide-y divide-zinc-800">
                  {user.businesses
                    .filter(b => b.id !== activeBusinessId)
                    .map(b => (
                      <button
                        key={b.id}
                        onClick={() => setActiveBusiness(b.id)}
                        className="w-full px-4 py-3 text-left text-sm text-zinc-300 hover:text-zinc-100 hover:bg-zinc-900/60 transition-all flex items-center gap-2.5"
                      >
                        {b.logoUrl ? (
                          <img src={b.logoUrl} alt={b.title} className="w-5 h-5 rounded-md object-cover" />
                        ) : (
                          <div className="w-5 h-5 rounded-md bg-zinc-800 flex items-center justify-center text-[10px] text-zinc-400 font-bold">
                            {b.title.charAt(0)}
                          </div>
                        )}
                        <span className="truncate font-medium">{b.title}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-2">
              <button
                onClick={() => window.location.href = '/onboarding'}
                className="w-full py-2.5 px-4 rounded-lg bg-zinc-200 hover:bg-zinc-105 text-zinc-950 font-semibold text-sm transition-all shadow-md active:scale-[0.98]"
              >
                Create a New Business
              </button>
            </div>
          </div>
        </div>
      ) : children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}

