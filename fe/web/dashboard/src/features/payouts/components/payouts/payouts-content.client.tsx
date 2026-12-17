"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import {
  ShieldAlert, Info, FileText, RefreshCw,
  ShieldQuestion, Database, History
} from "lucide-react";
import { Tooltip } from "@/components/ui/Tooltip";
import { useUser } from "@/context/UserContext";
import { useTheme } from "next-themes";

import {
  Elements,
  PayoutsSession,
  BalanceElement,
  WithdrawalsElement,
  StatusBannerElement,
  usePayoutsSessionRef,
  AvailableCashBreakdownElement,
  PendingBreakdownElement,
  ReserveBreakdownElement,
  TreasuryBreakdownElement
} from "@whop/embedded-components-react-js";
import { loadWhopElements } from "@whop/embedded-components-vanilla-js";
import { PayoutsActions } from "./payouts-actions.client";
import { getPayoutToken } from "../../services/payout";

const elements = loadWhopElements({ environment: 'production' });

interface Props {
  locale: string;
}

export function PayoutsContent({ locale }: Props) {
  const t = useTranslations('Payouts');
  const { user, isLive, activeBusinessId, loading: userLoading } = useUser();
  const { theme, resolvedTheme } = useTheme();
  const sessionRef = usePayoutsSessionRef();
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const currentTheme = (resolvedTheme || theme) === 'dark' ? 'dark' : 'light';

  if (userLoading || !mounted) return null;

  const activeBusiness = user?.businesses?.find((b: any) => b.id === activeBusinessId) as any;
  const isVerified = activeBusiness?.verified || false;

  const handleShowAvailableBreakdown = () => {
    const session = sessionRef.current?.payoutsSession;
    if (session) {
      session.showAvailableCashBreakdownModal({});
    }
  };
  const handleShowPendingBreakdown = () => {
    const session = sessionRef.current?.payoutsSession;
    if (session) {
      session.showPendingBreakdownModal({});
    }
  };
  const handleShowReserveBreakdown = () => {
    const session = sessionRef.current?.payoutsSession;
    if (session) {
      session.showReserveBreakdownModal({});
    }
  };
  const handleShowTreasuryBreakdown = () => {
    const session = sessionRef.current?.payoutsSession;
    if (session) {
      session.showTreasuryBreakdownModal({});
    }
  };

  const content = (
    <div className="min-h-screen transition-colors duration-300">
      {!isLive && (
        <div className="bg-amber-50 rounded-lg dark:bg-amber-500/10 border-b border-amber-200 dark:border-amber-500/20 py-2.5 px-4 sticky top-0 z-50">
          <div className="max-w-8xl mx-auto flex items-center justify-center gap-2 text-amber-800 dark:text-amber-400 text-xs  ">
            <ShieldAlert className="w-4 h-4" />
            <span>{t('liveModeOnlyHeader')}</span>
          </div>
        </div>
      )}

      <div className="space-y-8 pb-24 pt-8  max-w-8xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-xl  tracking-tight text-zinc-900 dark:text-zinc-50">
              {t('title')}
            </h1>
            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 max-w-2xl">
              {t('description')}
            </p>
          </div>

          <PayoutsActions
            sessionRef={sessionRef}
            isVerified={isVerified}
            isLive={isLive}
          />
        </div>

        {isLive && (
          <div className="animate-in fade-in slide-in-from-top-2 duration-500">
            <StatusBannerElement fallback={<div className="h-16 animate-pulse bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800" />} />
          </div>
        )}

        <div className="grid grid-cols-1 gap-6">
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg  text-zinc-900 dark:text-zinc-50">{t('balanceOverview')}</h2>
                  <Tooltip content={t('overviewTooltip')}>
                    <Info className="w-3.5 h-3.5 text-zinc-400" />
                  </Tooltip>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={handleShowAvailableBreakdown}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-zinc-600 dark:text-zinc-300 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-emerald-500/50 hover:text-emerald-600 transition-all text-xs font-medium"
                  >
                    <FileText className="w-3 h-3" />
                    {t('available.label')}
                  </button>
                  <button
                    onClick={handleShowPendingBreakdown}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-zinc-600 dark:text-zinc-300 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-blue-500/50 hover:text-blue-600 transition-all text-xs font-medium"
                  >
                    <RefreshCw className="w-3 h-3" />
                    {t('pending.label')}
                  </button>
                  <button
                    onClick={handleShowReserveBreakdown}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-zinc-600 dark:text-zinc-300 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-amber-500/50 hover:text-amber-600 transition-all text-xs font-medium"
                  >
                    <ShieldQuestion className="w-3 h-3" />
                    {t('reserve.label')}
                  </button>
                  <button
                    onClick={handleShowTreasuryBreakdown}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-zinc-600 dark:text-zinc-300 bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-purple-500/50 hover:text-purple-600 transition-all text-xs font-medium"
                  >
                    <Database className="w-3 h-3" />
                    {t('treasury')}
                  </button>
                </div>
              </div>

              {isLive ? (
                <>
                  <BalanceElement fallback={<div className="animate-pulse h-24 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg" />} />
                </>
              ) : (
                <div className="h-24 bg-zinc-50 dark:bg-zinc-900/30 rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-600 dark:text-zinc-300 transition-colors">
                  <ShieldAlert className="w-5 h-5 opacity-50" />
                  <span className=" tracking-tight">{t('liveModeOnlyData')}</span>
                </div>
              )}
            </div>

            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-2 px-1">
                <h2 className="text-lg  text-zinc-900 dark:text-zinc-50">{t('recentActivity')}</h2>
              </div>
              {isLive ? (
                <WithdrawalsElement fallback={<div className="animate-pulse h-64 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg" />} />
              ) : (
                <div className="h-64 bg-zinc-50 dark:bg-zinc-900/30 rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 flex flex-col items-center justify-center gap-2 text-zinc-400 dark:text-zinc-600 dark:text-zinc-300 transition-colors">
                  <History className="w-6 h-6 opacity-30" />
                  <span className=" tracking-tight">{t('liveModeOnlyData')}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  if (!isLive) return content;

  return (
    <Elements
      elements={elements}
      appearance={{
        theme: { appearance: currentTheme },
        classes: {
          ".Button": {
            "height": "44px",
            "border-radius": "8px",
            "font-weight": "600",
            "font-size": "14px",
            "transition": "all 0.15s ease"
          },
          ".Container": {
            "border-radius": "12px",
            "background": "transparent",
            "border": `1px solid ${currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'}`,
            "color": currentTheme === 'dark' ? '#ffffff' : '#09090b'
          },
          ".Text": { "color": currentTheme === 'dark' ? '#ffffff' : '#09090b' },
          ".Modal": { "min-width": "500px", "max-width": "90vw" }
        }
      }}
    >
      <PayoutsSession
        ref={sessionRef}
        token={async () => {
          const res = await getPayoutToken();
          return res.token;
        }}
        companyId={user?.whopId || ""}
        redirectUrl={typeof window !== 'undefined' ? window.location.origin + '/payouts' : ''}
      >
        {content}
      </PayoutsSession>
    </Elements>
  );
}
