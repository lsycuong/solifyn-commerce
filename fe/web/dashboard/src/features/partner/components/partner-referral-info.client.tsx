"use client";

import { useState, useMemo, useEffect } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  Link2,
  CircleDollarSign,
  Store,
  ReceiptText,
  Check,
  Copy,
} from "lucide-react";
import { PartnerStats } from "../types";

interface PartnerReferralInfoProps {
  stats: PartnerStats;
  referredCount: number;
}

export function PartnerReferralInfo({ stats, referredCount }: PartnerReferralInfoProps) {
  const t = useTranslations("Partner");
  const [isCopied, setIsCopied] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const referralUrl = useMemo(() => {
    if (!isMounted || !stats.partnerCode) return "";
    return `${window.location.origin}/new?ref=${stats.partnerCode}`;
  }, [isMounted, stats.partnerCode]);

  const handleCopyLink = () => {
    if (!referralUrl) return;
    void navigator.clipboard.writeText(referralUrl);
    setIsCopied(true);
    toast.success(t("copied"));
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="p-6 rounded-xl border border-zinc-300 dark:border-white/15 flex flex-col justify-between space-y-6 relative overflow-hidden">
      <div className="space-y-5">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-lg border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 shrink-0">
            <Link2 className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base font-semibold text-zinc-950 dark:text-zinc-200">
                {t("referralLink")}
              </h3>
              <span className="inline-flex items-center rounded-full border border-zinc-200 px-2 py-0.5 text-[10px] font-semibold  text-zinc-600 dark:border-white/10 dark:text-zinc-300">
                {t("commissionBadge")}
              </span>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
              {t("referralDescription")}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-white/10 p-3.5 space-y-3">
          <div className="flex items-center gap-2 text-[11px] font-semibold  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">
            <CircleDollarSign className="w-3.5 h-3.5" />
            {t("yourReferralLink")}
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 p-2.5 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 rounded-lg">
            <span className="text-xs font-mono text-zinc-800 dark:text-zinc-200 select-all truncate flex-1 w-full sm:w-auto text-center sm:text-left">
              {referralUrl}
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:py-1.5 bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-200 dark:hover:bg-zinc-200 text-zinc-200 dark:text-zinc-950 rounded-md transition-all shrink-0 active:scale-95 text-xs font-medium"
              title={t("copyLink")}
            >
              {isCopied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  {t("copiedShort")}
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  {t("copy")}
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
