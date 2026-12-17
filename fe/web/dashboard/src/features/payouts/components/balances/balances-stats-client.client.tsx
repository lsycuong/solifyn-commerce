"use client";

import { useState, useEffect } from "react";
import { Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useUser } from "@/context/UserContext";
import {
  Elements,
  PayoutsSession,
  BalanceElement
} from "@whop/embedded-components-react-js";
import { loadWhopElements } from "@whop/embedded-components-vanilla-js";
import { getPayoutToken } from "../../services/payout";

const elements = loadWhopElements({ environment: 'production' });

interface Props {
  dbBalance: number;
  dbCurrency: string;
}

export function BalancesStatsClient({ dbBalance, dbCurrency }: Props) {
  const bt = useTranslations('Balances');
  const { user, isLive } = useUser();
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="animate-pulse h-[140px] bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-200 dark:border-zinc-800" />
    );
  }

  const currentTheme = (resolvedTheme || theme) === 'dark' ? 'dark' : 'light';

  if (!isLive) {
    // Return original DB-based balance rendering when in Test Mode
    return (
      <div className="bg-white dark:bg-[#111] border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="w-12 h-12 rounded-xl bg-zinc-50 dark:bg-zinc-200/5 flex items-center justify-center shrink-0 border border-zinc-100 dark:border-zinc-800 shadow-inner">
              <Wallet className="w-6 h-6 text-zinc-600 dark:text-zinc-300" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <p className=" text-zinc-400 tracking-tight">{bt('stats.totalBalance')}</p>
              </div>
              <p className="text-xl  text-zinc-900 dark:text-zinc-200 tracking-tight leading-none">
                {dbBalance.toLocaleString('en-US', { style: 'currency', currency: dbCurrency || 'USD' })}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Live Mode: Render Whop Balance Element beautifully
  return (
    <Elements
      elements={elements}
      appearance={{
        theme: { appearance: currentTheme },
        classes: {
          ".Container": {
            "border-radius": "12px",
            "background": currentTheme === 'dark' ? '#111111' : '#ffffff',
            "border": `1px solid ${currentTheme === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)'}`,
            "color": currentTheme === 'dark' ? '#ffffff' : '#09090b'
          },
          ".Text": { "color": currentTheme === 'dark' ? '#ffffff' : '#09090b' },
          ".Button": {
            "height": "40px",
            "border-radius": "8px",
            "font-weight": "600",
            "font-size": "13px"
          }
        }
      }}
    >
      <PayoutsSession
        token={async () => {
          const res = await getPayoutToken();
          return res.token;
        }}
        companyId={user?.whopId || ""}
        redirectUrl={typeof window !== 'undefined' ? window.location.origin + '/balances' : ''}
      >
        <BalanceElement fallback={<div className="animate-pulse h-[140px] bg-zinc-50 dark:bg-zinc-800/50 rounded-xl" />} />
      </PayoutsSession>
    </Elements>
  );
}
