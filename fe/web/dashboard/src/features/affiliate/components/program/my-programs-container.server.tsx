
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/routing";
import { apiFetch, isRedirectError } from "@/lib/api-server";
import {
  TrendingUp,
  HandCoins,
  UserCheck,
  Target,
  Settings,
  Tag,
  Users,
  History,
} from "lucide-react";
import { MyProgramsChart } from "./my-programs-chart.client";
import { ProgramSettingsForm } from "./program-settings-form.client";
import { ProgramOverrides } from "./program-overrides.client";
import { ProgramPartners } from "./program-partners.client";
import { ProgramLedger } from "./program-ledger.client";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { getTimeframeRange, toDateKey, startOfDay, addDays } from "../date-utils";
import { ProgramSettings, ProgramConnection, ProgramLedgerEntry, ProductOption, CollectionOption } from "../../types";

interface ContainerProps {
  locale: string;
  searchParams: { [key: string]: string | undefined };
}

export async function MyProgramsContainer({ locale, searchParams }: ContainerProps) {
  const t = await getTranslations("Affiliate.programs");

  let settings: ProgramSettings | null = null;
  let connections: ProgramConnection[] = [];
  let ledger: ProgramLedgerEntry[] = [];
  let products: ProductOption[] = [];
  let collections: CollectionOption[] = [];

  try {
    const [settingsData, connectionsData, ledgerData, productsData, collectionsData] = await Promise.all([
      apiFetch("/affiliate/program/settings"),
      apiFetch("/affiliate/program/connections"),
      apiFetch("/affiliate/program/ledger"),
      apiFetch("/products").catch(() => []),
      apiFetch("/collections").catch(() => []),
    ]);
    settings = settingsData;
    connections = connectionsData || [];
    ledger = ledgerData || [];
    products = productsData || [];
    collections = collectionsData || [];
  } catch (err: any) {
    if (isRedirectError(err)) throw err;
    console.error("Failed to load program data on server:", err);
  }

  const validLedger = ledger.filter((entry) => entry.status !== "CANCELLED");
  const totalReferredVolume = connections.reduce((sum, c) => sum + Number(c.totalSalesAmount || 0), 0) || validLedger.reduce((sum, e) => sum + Number(e.grossAmount || 0), 0);
  const totalCommissionPaid = connections.reduce((sum, c) => sum + Number(c.totalCommissionPaid || 0), 0) || validLedger.reduce((sum, e) => sum + Number(e.commissionAmount || 0), 0);
  const activeRecruiters = connections.filter((c) => c.status === "ACTIVE").length;
  const pendingRecruiters = connections.filter((c) => c.status === "PENDING_APPROVAL").length;
  const roi = totalCommissionPaid > 0 ? totalReferredVolume / totalCommissionPaid : 0;

  const firstDate = validLedger.reduce<Date | null>((earliest, e) => {
    const date = new Date(e.createdAt);
    return !earliest || date < earliest ? date : earliest;
  }, null);

  const timeframe = searchParams.program_timeframe || "30d";
  const customStart = searchParams.program_start || "";
  const customEnd = searchParams.program_end || "";
  const chartMode = searchParams.program_mode || "daily";

  const { start, end } = getTimeframeRange(timeframe, customStart, customEnd, firstDate || addDays(new Date(), -29));
  const dailyTotals = new Map<string, { gross: number; commission: number; refunds: number }>();
  for (let cursor = startOfDay(start); cursor <= end; cursor = addDays(cursor, 1)) {
    dailyTotals.set(toDateKey(cursor), { gross: 0, commission: 0, refunds: 0 });
  }

  validLedger.forEach((entry) => {
    const date = new Date(entry.createdAt);
    if (date >= start && date <= end) {
      const key = toDateKey(date);
      const vals = dailyTotals.get(key);
      if (vals) {
        const cAmt = Number(entry.commissionAmount || 0);
        const gAmt = Number(entry.grossAmount || 0);
        if (cAmt >= 0) {
          vals.gross += gAmt;
          vals.commission += cAmt;
        } else {
          vals.refunds += Math.abs(cAmt);
        }
      }
    }
  });

  let runningG = 0, runningC = 0, runningR = 0;
  const chartData = Array.from(dailyTotals.entries()).map(([date, vals]) => {
    runningG += vals.gross;
    runningC += vals.commission;
    runningR += vals.refunds;
    return {
      date,
      gross: chartMode === "cumulative" ? runningG : vals.gross,
      commission: chartMode === "cumulative" ? runningC : vals.commission,
      refunds: chartMode === "cumulative" ? runningR : vals.refunds,
    };
  });

  const topRecruiters = [...connections].sort((a, b) => Number(b.totalSalesAmount || 0) - Number(a.totalSalesAmount || 0)).slice(0, 6);
  const activeTab = searchParams.activeTab || "settings";

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="space-y-1.5">
        <h1 className="text-2xl  tracking-tight text-zinc-950 dark:text-zinc-200 flex items-center gap-2.5">
          <Settings className="w-7 h-7 text-zinc-600 dark:text-zinc-400" />
          {t("title")}
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-sm">{t("subtitle")}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          { label: t("merchantRevenue"), value: `$${totalReferredVolume.toFixed(2)}`, hint: t("merchantRevenueHint"), icon: TrendingUp },
          { label: t("commissionSpent"), value: `$${totalCommissionPaid.toFixed(2)}`, hint: t("commissionSpentHint"), icon: HandCoins },
          { label: t("activeRecruiters"), value: activeRecruiters.toString(), hint: pendingRecruiters > 0 ? t("pendingRecruiters", { count: pendingRecruiters }) : t("noPendingRecruiters"), icon: UserCheck },
          { label: t("returnMultiple"), value: roi > 0 ? `${roi.toFixed(1)}x` : "-", hint: t("returnMultipleHint"), icon: Target },
        ].map(({ label, value, hint, icon: Icon }) => (
          <div key={label} className="p-5 rounded-xl border border-zinc-200 dark:border-white/10 ">
            <div className="flex items-center justify-between">
              <span className="text-zinc-600 dark:text-zinc-400 text-sm flex items-center gap-1.5">
                {label}
                <InfoTooltip content={hint} />
              </span>
              <Icon className="w-4 h-4 text-zinc-600 dark:text-zinc-400" />
            </div>
            <div className="mt-4">
              <span className="text-xl  text-zinc-950 dark:text-zinc-200">{value}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="w-full">
        <MyProgramsChart data={chartData} />
      </div>

      <div className="flex border-b border-zinc-200 dark:border-zinc-800 space-x-6 text-sm">
        {[
          { id: "settings", label: t("settings"), icon: Settings },
          { id: "overrides", label: t("overrides"), icon: Tag },
          { id: "partners", label: t("recruiters", { count: connections.length }), icon: Users },
          { id: "ledger", label: t("ledger"), icon: History },
        ].map((tab) => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <Link
              key={tab.id}
              href={`/affiliate/programs?activeTab=${tab.id}`}
              scroll={false}
              className={`pb-3  transition-all relative ${isSelected ? "text-zinc-950 dark:text-zinc-200 border-b-2 border-zinc-950 dark:border-white " : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-300"}`}
            >
              <span className="flex items-center gap-2">
                <Icon className="w-4 h-4" />
                {tab.label}
              </span>
            </Link>
          );
        })}
      </div>

      <div>
        {activeTab === "settings" && settings && <ProgramSettingsForm initialSettings={settings} />}
        {activeTab === "overrides" && settings && <ProgramOverrides initialSettings={settings} products={products} collections={collections} />}
        {activeTab === "partners" && <ProgramPartners initialConnections={connections} />}
        {activeTab === "ledger" && <ProgramLedger initialLedger={ledger} />}
      </div>

      <div className="p-6 rounded-xl border border-zinc-200 dark:border-white/10 space-y-6 ">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800 pb-4">
          <div>
            <h3 className="text-sm  text-zinc-900 dark:text-zinc-200">{t("topRecruiters")}</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 mt-1">{t("topRecruitersDesc")}</p>
          </div>
        </div>
        {topRecruiters.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-zinc-200 dark:border-white/10 rounded-xl">
            <Users className="w-8 h-8 text-zinc-400 mx-auto mb-2" />
            <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-400">{t("noRecruiters")}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {topRecruiters.map((recruiter) => {
              const maxVolume = Math.max(...topRecruiters.map((item) => item.totalSalesAmount), 1);
              const width = Math.max(6, (recruiter.totalSalesAmount / maxVolume) * 100);
              return (
                <div key={recruiter.id} className="p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3">
                  <div className="flex items-start justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className=" text-zinc-950 dark:text-zinc-200 truncate text-sm">{recruiter.storeName}</p>
                      <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 mt-1">
                        Commission Paid: <span className=" text-zinc-800 dark:text-zinc-300">${recruiter.totalCommissionPaid.toFixed(2)}</span>
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[10px]  text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 block ">Sales Referred</span>
                      <span className="text-base  text-zinc-950 dark:text-zinc-200 block mt-0.5">${recruiter.totalSalesAmount.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-zinc-400">
                      <span>Contribution</span>
                      <span>{width.toFixed(0)}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-100 dark:bg-zinc-900 overflow-hidden">
                      <div className="h-full rounded-full bg-zinc-900 dark:bg-zinc-200" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
