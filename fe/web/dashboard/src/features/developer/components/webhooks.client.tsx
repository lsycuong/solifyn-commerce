"use client";

import React, { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Webhook } from "lucide-react";
import { useTheme } from "next-themes";
import { fetchWebhookPortalUrl } from "../services/developer";

export function WebhooksClient() {
  const t = useTranslations("DeveloperWebhooks");

  const [portalUrl, setPortalUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { theme, resolvedTheme } = useTheme();

  const loadPortal = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchWebhookPortalUrl();
      if (res && res.url) {
        setPortalUrl(res.url);
      } else {
        throw new Error("No portal URL returned");
      }
    } catch (err: any) {
      setError(err.message || "Failed to load webhook portal");
      toast.error(err.message || "Failed to load webhook portal");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPortal();
  }, []);

  const isDark = resolvedTheme === "dark" || theme === "dark";

  const getIframeUrl = () => {
    if (!portalUrl) return "";
    try {
      const urlObj = new URL(portalUrl);
      urlObj.searchParams.set("darkMode", isDark ? "true" : "false");
      urlObj.searchParams.set("primaryColorLight", "101828"); // Matches light mode foreground from globals.css
      urlObj.searchParams.set("primaryColorDark", "f9fafb");  // Matches dark mode foreground from globals.css
      return urlObj.toString();
    } catch (e) {
      return `${portalUrl}${portalUrl.includes("?") ? "&" : "?"}darkMode=${isDark ? "true" : "false"}&primaryColorLight=101828&primaryColorDark=f9fafb`;
    }
  };

  return (
    <div className="space-y-6 flex flex-col h-full min-h-[calc(100vh-12rem)] animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-xl tracking-tight text-zinc-900 dark:text-zinc-200 flex items-center gap-2 font-semibold">
            <Webhook className="w-6 h-6 text-zinc-600 dark:text-zinc-400 animate-pulse" />
            {t("title") || "Webhooks"}
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-sm">
            {t("subtitle") || "Configure endpoints and monitor delivery logs for subscription and billing events."}
          </p>
        </div>
      </div>

      {/* Portal Container */}
      <div className="flex-1 flex flex-col min-h-[600px] relative">
        {loading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-zinc-950/80 z-10">
            <div className="w-8 h-8 border-3 border-zinc-500 border-t-transparent rounded-full animate-spin mb-4" />
            <span className="text-zinc-600 dark:text-zinc-400 text-sm animate-pulse">Establishing secure connection to webhook portal...</span>
          </div>
        ) : error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-500/10 flex items-center justify-center text-red-500 mb-4">
              <Webhook className="w-6 h-6" />
            </div>
            <h3 className="text-zinc-900 dark:text-zinc-200 font-medium mb-1">Failed to Connect</h3>
            <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-sm max-w-md mb-4">{error}</p>
            <button
              onClick={loadPortal}
              className="px-4 py-2 bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-lg text-sm hover:bg-zinc-800 dark:hover:bg-zinc-100 transition-all font-medium"
            >
              Retry Connection
            </button>
          </div>
        ) : portalUrl ? (
          <iframe
            src={getIframeUrl()}
            className="w-full flex-1 min-h-[650px] border-none"
            allow="clipboard-write"
            title="Svix App Portal"
            loading="lazy"
          />
        ) : null}
      </div>
    </div>
  );
}
