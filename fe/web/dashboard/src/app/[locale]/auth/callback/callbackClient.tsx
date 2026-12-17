"use client";

import { useEffect, useState } from "react";
import { useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useUser } from "@/context/UserContext";
import { toast } from "sonner";

const getErrorMessage = (error: unknown, fallback: string) => {
    return error instanceof Error ? error.message : fallback;
};

interface AuthCallbackClientProps {
    serverToken?: string | null;
}

export default function AuthCallbackClient({ serverToken }: AuthCallbackClientProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { setActiveBusiness, refreshUser } = useUser();
    const [statusMsg, setStatusMsg] = useState("Securing session...");

    useEffect(() => {
        const token = searchParams.get("token") || serverToken;
        const onboarded = searchParams.get("onboarded") === "true";

        if (token) {
            const syncSandboxToken = async () => {
                setStatusMsg("Synchronizing environments...");
                let sandboxToken = "";
                try {
                    const sandboxData = await apiFetch("/auth/sync-login", {
                        method: "POST",
                        body: { liveToken: token },
                        baseUrl: process.env.NEXT_PUBLIC_API_URL_TEST,
                    }) as any;
                    sandboxToken = sandboxData.access_token;
                } catch (err) {
                    console.error("Failed to sync OAuth login with Sandbox:", err);
                }

                const expires = new Date(Date.now() + 30 * 864e5).toUTCString();
                const secure = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';

                // Save Live token
                document.cookie = `solifyn_token_live=${token}; expires=${expires}; path=/; SameSite=Lax${secure}`;
                localStorage.setItem("solifyn_token_live", token);

                // Save Sandbox token
                if (sandboxToken) {
                    document.cookie = `solifyn_token_test=${sandboxToken}; expires=${expires}; path=/; SameSite=Lax${secure}`;
                    localStorage.setItem("solifyn_token_test", sandboxToken);
                }

                // Legacy fallback
                document.cookie = `solifyn_token=${token}; expires=${expires}; path=/; SameSite=Lax${secure}`;
                localStorage.setItem("solifyn_token", token);

                // Reset active business IDs
                document.cookie = `solifyn_active_business_id_live=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;${secure}`;
                document.cookie = `solifyn_active_business_id_test=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;${secure}`;
                document.cookie = `solifyn_active_business_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;${secure}`;
                localStorage.removeItem("solifyn_active_business_id_live");
                localStorage.removeItem("solifyn_active_business_id_test");
                localStorage.removeItem("solifyn_active_business_id");

                // Handle temporary business creation if any
                const cached = localStorage.getItem("solifyn_temp_business:v1");
                if (cached) {
                    try {
                        setStatusMsg("Creating your business...");
                        const payload = JSON.parse(cached);
                        const res = await apiFetch("/user/full-business", {
                            method: "POST",
                            body: payload,
                        });
                        localStorage.removeItem("solifyn_temp_business:v1");
                        toast.success(`Business "${res.title || payload.title}" created successfully!`);
                        if (res && (res.businessId || res.id)) {
                            setActiveBusiness(res.businessId || res.id);
                        }
                    } catch (err: unknown) {
                        toast.error(getErrorMessage(err, "Failed to create business from referral"));
                    }
                }

                // Refresh user details to sync businesses in sidebar/context
                try {
                    await refreshUser();
                } catch { }

                window.location.href = cached ? "/" : onboarded ? "/" : "/onboarding";
            };

            syncSandboxToken();
        } else {
            // No token found, redirect back to login
            window.location.href = "/signin";
        }
    }, [router, searchParams, setActiveBusiness, refreshUser]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-[#0a0a0a]">
            <div className="flex flex-col items-center gap-4">
                <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
                <p className="text-zinc-600 dark:text-zinc-300 ">{statusMsg}</p>
            </div>
        </div>
    );
}

