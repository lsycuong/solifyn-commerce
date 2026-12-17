"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Settings, Globe, ArrowUpRight, ShieldQuestion } from "lucide-react";
import { useUser } from "@/context/UserContext";

interface Props {
  sessionRef: any;
  isVerified: boolean;
  isLive: boolean;
}

export function PayoutsActions({ sessionRef, isVerified, isLive }: Props) {
  const t = useTranslations('Payouts');
  const { refreshUser } = useUser();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleSetupAutoWithdraw = () => {
    const session = sessionRef.current?.payoutsSession;
    if (session) {
      session.showAutomaticWithdrawModal({
        onComplete: () => {
          refreshUser();
          setRefreshKey(prev => prev + 1);
        }
      });
    }
  };

  const handleChangeCountry = () => {
    const session = sessionRef.current?.payoutsSession;
    if (session) {
      session.showChangeAccountCountryModal({
        onCountryChanged: () => {
          refreshUser();
          setRefreshKey(prev => prev + 1);
        }
      });
    }
  };

  const handleResetAccount = () => {
    const session = sessionRef.current?.payoutsSession;
    if (session) {
      session.showResetAccountModal({
        onReset: () => {
          refreshUser();
          setRefreshKey(prev => prev + 1);
        }
      });
    }
  };

  const handleVerify = () => {
    const session = sessionRef.current?.payoutsSession;
    if (session) {
      session.showVerifyModal({
        onVerificationSubmitted: () => {
          refreshUser();
          setRefreshKey(prev => prev + 1);
        }
      });
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {isVerified ? (
        <>
          <button
            onClick={handleResetAccount}
            className="flex items-center gap-2 px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg  transition-all bg-white dark:bg-zinc-900"
          >
            <Settings className="w-4 h-4 text-zinc-600 dark:text-zinc-300" />
            {t('changeAccountDetails')}
          </button>

          <button
            onClick={handleChangeCountry}
            className="flex items-center gap-2 px-4 py-2 border border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg  transition-all bg-white dark:bg-zinc-900"
          >
            <Globe className="w-4 h-4" />
            {t('changeCountry')}
          </button>
          <div className="h-8 w-[1px] bg-zinc-200 dark:bg-zinc-800 mx-1" />

          <button
            onClick={handleSetupAutoWithdraw}
            className="flex items-center gap-2 px-4 py-2 bg-zinc-900 dark:bg-zinc-50 text-zinc-200 dark:text-zinc-900 rounded-lg  transition-all hover:opacity-90 "
          >
            <ArrowUpRight className="w-4 h-4" />
            {t('setupAutoWithdraw')}
          </button>
        </>
      ) : isLive ? (
        <button
          onClick={handleVerify}
          className="flex items-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-700 text-zinc-200 rounded-md  transition-all shadow-lg shadow-emerald-500/20 active:scale-[0.98]"
        >
          <ShieldQuestion className="w-4 h-4" />
          {t('verifyAccount')}
        </button>
      ) : null}
    </div>
  );
}
