"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { useRouter } from "@/i18n/routing";
import { ShieldCheck, Loader2, ArrowRight, AlertTriangle, KeyRound } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function AcceptInviteClient({ locale }: { locale: string }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleAccept = async () => {
    if (!token) {
      setError("Invitation token is missing.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Call public acceptance route in the backend
      const data = await apiFetch("/team/invite/accept", {
        method: "POST",
        body: { token },
      });

      if (!data || !data.access_token) {
        throw new Error("Failed to receive authentication details.");
      }

      // Sync login to Sandbox
      let sandboxToken = "";
      try {
        const sandboxData = await apiFetch("/auth/sync-login", {
          method: "POST",
          body: { liveToken: data.access_token },
          baseUrl: process.env.NEXT_PUBLIC_API_URL_TEST,
        }) as any;
        sandboxToken = sandboxData.access_token;
      } catch (err) {
        console.error("[Accept Invite] Failed to sync login to Sandbox:", err);
      }

      // Save token in cookie for RSC support
      const expires = new Date(Date.now() + 30 * 864e5).toUTCString();
      const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `solifyn_token_live=${data.access_token}; expires=${expires}; path=/; SameSite=Lax${secure}`;
      localStorage.setItem("solifyn_token_live", data.access_token);

      if (sandboxToken) {
        document.cookie = `solifyn_token_test=${sandboxToken}; expires=${expires}; path=/; SameSite=Lax${secure}`;
        localStorage.setItem("solifyn_token_test", sandboxToken);
      }

      document.cookie = `solifyn_token=${data.access_token}; expires=${expires}; path=/; SameSite=Lax${secure}`;
      localStorage.setItem("solifyn_token", data.access_token);

      // Save active business ID if present
      const bizId = data.user?.activeBusinessId || data.activeBusinessId;
      if (bizId) {
        document.cookie = `solifyn_active_business_id_live=${bizId}; expires=${expires}; path=/; SameSite=Lax${secure}`;
        localStorage.setItem("solifyn_active_business_id_live", bizId);

        document.cookie = `solifyn_active_business_id=${bizId}; expires=${expires}; path=/; SameSite=Lax${secure}`;
        localStorage.setItem("solifyn_active_business_id", bizId);
      }

      setSuccess(true);

      // Redirect to dashboard after a short delay
      setTimeout(() => {
        router.push("/");
        // Force fully reload page to reload context/headers
        window.location.href = "/";
      }, 1500);
    } catch (err: any) {
      console.error("[Accept Invite] Error:", err);
      setError(err.message || "Failed to accept the invitation. The link may have expired or is invalid.");
    } finally {
      setLoading(false);
    }
  };

  // Auto-validate/trigger acceptance if token is present to make it seamless
  useEffect(() => {
    if (token) {
      handleAccept();
    } else {
      setError("Invalid invitation link. Token is missing.");
    }
  }, [token]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] flex items-center justify-center p-4 selection:bg-black selection:text-zinc-200">
      <div className="w-full max-w-[420px]">
        {/* Header / Brand */}
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-12 h-12 bg-black dark:bg-zinc-200 rounded-xl flex items-center justify-center mb-6 shadow-2xl shadow-black/20">
            <KeyRound className="w-6 h-6 text-zinc-200 dark:text-black" />
          </div>
          <h1 className="text-xl tracking-tight text-zinc-900 dark:text-zinc-50 ">
            Accept Invitation
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 mt-1 ">
            Joining your team on Solifyn Payments
          </p>
        </div>

        {/* Card Body */}
        <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-white/10 rounded-[32px] p-8 shadow-xl relative overflow-hidden">
          <AnimatePresence mode="wait">
            {loading && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-10 space-y-4 text-center"
              >
                <Loader2 className="w-10 h-10 animate-spin text-zinc-800 dark:text-zinc-200" />
                <div className="space-y-1">
                  <h3 className="text-base  text-zinc-900 dark:text-zinc-200">Joining Business...</h3>
                  <p className=" text-zinc-600 dark:text-zinc-400">We are processing your invitation and configuring your account.</p>
                </div>
              </motion.div>
            )}

            {success && !loading && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-10 space-y-4 text-center"
              >
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center border border-emerald-500/20">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base  text-zinc-900 dark:text-zinc-200">Invitation Accepted!</h3>
                  <p className=" text-zinc-600 dark:text-zinc-400">Welcome to your team! Redirecting you now...</p>
                </div>
              </motion.div>
            )}

            {error && !loading && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-6 space-y-4 text-center"
              >
                <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-500 flex items-center justify-center border border-red-500/20">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-base  text-zinc-900 dark:text-zinc-200">Something went wrong</h3>
                  <p className=" text-red-500 bg-red-500/5 p-3.5 rounded-xl border border-red-500/10 leading-normal">
                    {error}
                  </p>
                </div>

                <button
                  onClick={() => router.push("/signin")}
                  className="w-full mt-4 py-3 bg-black dark:bg-zinc-200 text-zinc-200 dark:text-black  rounded-xl hover:bg-zinc-900 dark:hover:bg-zinc-100 active:scale-95 transition-all  cursor-pointer"
                >
                  Return to Sign In
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

export default async function AcceptInvitePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-zinc-50 dark:bg-[#0a0a0a] flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-600 dark:text-zinc-400" />
      </div>
    }>
      <AcceptInviteClient locale={locale} />
    </Suspense>
  );
}


