"use client";

import { useState } from "react";
import { Download, Key } from "lucide-react";
import { EntitlementsModal } from "./entitlements-modal.client";

interface EntitlementsSectionProps {
  order: any;
  t: any;
}

export function EntitlementsSection({ order, t }: EntitlementsSectionProps) {
  const [activeView, setActiveView] = useState<"files" | "license" | null>(null);

  if (!order || (!order.filesSnapshot && !order.licenseKey)) return null;

  const files = order.filesSnapshot || [];
  const licenseKey = order.licenseKey;

  return (
    <section className="space-y-6">
      <h3 className=" text-zinc-900 dark:text-zinc-200">
        {t("Entitlements.title")}
      </h3>

      <div className="space-y-3">
        {/* Digital Delivery Item */}
        {files.length > 0 && (
          <div className="group relative flex items-center justify-between p-4 rounded-lg border border-zinc-300 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-white/10 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-md bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 group-hover:scale-110 transition-transform duration-500">
                <Download className="w-5 h-5" />
              </div>
              <div>
                <h4 className=" text-zinc-900 dark:text-zinc-200">
                  {t("Entitlements.digitalDelivery")} — {t("Entitlements.filesCount", { count: files.length })}
                </h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-300">{t("Entitlements.availableDownload")}</p>
              </div>
            </div>
            <button
              onClick={() => setActiveView("files")}
              className="px-4 py-1 rounded-md bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-black  hover:opacity-90 active:scale-95 transition-all"
            >
              {t("Entitlements.view")}
            </button>
          </div>
        )}

        {/* License Key Item */}
        {licenseKey && (
          <div className="group relative flex items-center justify-between p-4 rounded-lg border border-zinc-300 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-white/10 transition-all duration-300">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-md bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-600 dark:text-zinc-300 group-hover:scale-110 transition-transform duration-500">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h4 className=" text-zinc-900 dark:text-zinc-200">
                  {t("Entitlements.licenseKey")}
                </h4>
                <p className="text-xs text-zinc-600 dark:text-zinc-300">{t("Entitlements.readyActivation")}</p>
              </div>
            </div>
            <button
              onClick={() => setActiveView("license")}
              className="px-4 py-1 rounded-md bg-zinc-900 dark:bg-zinc-200 text-zinc-200 dark:text-black  hover:opacity-90 active:scale-95 transition-all"
            >
              {t("Entitlements.view")}
            </button>
          </div>
        )}
      </div>

      <EntitlementsModal
        isOpen={!!activeView}
        onClose={() => setActiveView(null)}
        view={activeView}
        files={files}
        licenseKey={licenseKey}
        t={t}
      />
    </section>
  );
}
