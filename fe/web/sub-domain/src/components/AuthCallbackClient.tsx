"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

interface AuthCallbackClientProps {
  serverToken?: string | null;
}

export function AuthCallbackClient({ serverToken }: AuthCallbackClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get("token") || serverToken;

    if (token) {
      // Save token in cookie & localStorage
      const expires = new Date(Date.now() + 30 * 864e5).toUTCString();
      document.cookie = `customer_token=${token}; expires=${expires}; path=/; SameSite=Lax`;
      if (typeof window !== 'undefined' && window.location.hostname.includes('.') && !window.location.hostname.includes('localhost') && !/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(window.location.hostname)) {
        const rootDomain = window.location.hostname.split('.').slice(-2).join('.');
        document.cookie = `customer_token=${token}; expires=${expires}; path=/; SameSite=Lax; domain=.${rootDomain}`;
      }
      localStorage.setItem("customer_token", token);

      // Redirect back to home
      router.push("/");
    } else {
      router.push("/");
    }
  }, [router, searchParams, serverToken]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
        <p className="text-zinc-400">Completing login...</p>
      </div>
    </div>
  );
}
