
import { getTranslations } from "next-intl/server";
import { apiFetch, isRedirectError } from "@/lib/api-server";
import { UsersRound, Clock, Wallet, ArrowUpRight, Award } from "lucide-react";
import { MyEarningsChart } from "./my-earnings-chart.client";
import { MyEarningsLinks } from "./my-earnings-links.client";
import { MyEarningsLedger } from "./my-earnings-ledger.client";
import { getTimeframeRange, toDateKey, startOfDay, addDays } from "../date-utils";
import { EarningsStats, EarningsConnection, EarningsLedgerEntry } from "../../types";

interface ContainerProps {
  locale: string;
  searchParams: { [key: string]: string | undefined };
}

export async function MyEarningsContainer({ searchParams }: ContainerProps) {
  const t = await getTranslations("Affiliate.earnings");

  let stats: EarningsStats | null = null;
  let connections: EarningsConnection[] = [];
  let ledger: EarningsLedgerEntry[] = [];

  try {
    const [statsData, connectionsData, ledgerData] = await Promise.all([
      apiFetch("/affiliate/earnings/stats"),
      apiFetch("/affiliate/earnings/connections"),
      apiFetch("/affiliate/earnings/ledger"),
    ]);
    stats = statsData;
    connections = connectionsData || [];
    ledger = ledgerData || [];
  } catch (err: any) {
    if (isRedirectError(err)) throw err;
    console.error("Failed to load earnings data on server:", err);
  }

  const validLedger = ledger.filter((entry) => entry.status !== "CANCELLED");
  const firstDate = validLedger.reduce<Date | null>((earliest, e) => {
    const date = new Date(e.createdAt);
    return !earliest || date < earliest ? date : earliest;
  }, null);

  const timeframe = searchParams.affiliate_earnings_timeframe || "30d";
  const customStart = searchParams.affiliate_earnings_start || "";
  const customEnd = searchParams.affiliate_earnings_end || "";
  const chartMode = searchParams.affiliate_earnings_mode || "daily";

  const { start, end } = getTimeframeRange(timeframe, customStart, customEnd, firstDate || addDays(new Date(), -29));
  const dailyEarnings = new Map<string, number>();
  const dailyRefunds = new Map<string, number>();
  for (let cursor = startOfDay(start); cursor <= end; cursor = addDays(cursor, 1)) {
    const key = toDateKey(cursor);
    dailyEarnings.set(key, 0);
    dailyRefunds.set(key, 0);
  }

  validLedger.forEach((entry) => {
    const date = new Date(entry.createdAt);
    if (date >= start && date <= end) {
      const key = toDateKey(date);
      const amt = Number(entry.commissionAmount || 0);
      if (amt >= 0) {
        dailyEarnings.set(key, (dailyEarnings.get(key) || 0) + amt);
      } else {
        dailyRefunds.set(key, (dailyRefunds.get(key) || 0) + Math.abs(amt));
      }
    }
  });

  let runningE = 0, runningR = 0;
  const chartData = Array.from(dailyEarnings.entries()).map(([date, earn]) => {
    const ref = dailyRefunds.get(date) || 0;
    runningE += earn;
    runningR += ref;
    return {
      date,
      earnings: chartMode === "cumulative" ? runningE : earn,
      refunds: chartMode === "cumulative" ? runningR : ref,
    };
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-200 flex items-center gap-2.5">
          <UsersRound className="w-7 h-7 text-zinc-600 dark:text-zinc-400" />
          {t("title")}
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-sm max-w-2xl">{t("subtitle")}</p>
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: t("pending"), value: stats.pending, icon: Clock },
            { label: t("available"), value: stats.available, icon: Wallet },
            { label: t("transferred"), value: stats.transferred, icon: ArrowUpRight },
            { label: t("lifetime"), value: stats.totalEarned, icon: Award },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="p-5 rounded-xl border border-zinc-200 dark:border-white/10  flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-600 dark:text-zinc-400">{label}</span>
                <Icon className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
              </div>
              <div className="mt-4">
                <span className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200">${value.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <MyEarningsChart data={chartData} />
      <MyEarningsLinks initialConnections={connections} />
      <MyEarningsLedger initialLedger={ledger} />
    </div>
  );
}
