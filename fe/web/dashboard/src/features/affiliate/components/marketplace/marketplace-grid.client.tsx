"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Search, Globe, RefreshCw } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Select } from "@/components/ui/Select";
import { fetchMarketplace, fetchEarningsConnections, joinProgram } from "../../services/affiliate";
import { MarketplaceCard } from "./marketplace-card.client";
import { MarketplaceStore } from "../../types";
import { useSearchParams, useRouter } from "next/navigation";
import { toast } from "sonner";

interface MarketplaceGridProps {
  initialStores: MarketplaceStore[];
}

export function MarketplaceGrid({ initialStores }: MarketplaceGridProps) {
  const t = useTranslations("Affiliate.marketplace");
  const searchParams = useSearchParams();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"explore" | "joined">("explore");
  const [justJoinedId, setJustJoinedId] = useState<string | null>(null);

  // Explore query
  const { data: stores = [], refetch } = useQuery({
    queryKey: ["affiliate", "marketplace"],
    queryFn: fetchMarketplace,
    initialData: initialStores,
  });

  // Joined query
  const { data: joinedConnections = [], refetch: refetchJoined, isLoading: loadingJoined } = useQuery({
    queryKey: ["affiliate", "joined-connections"],
    queryFn: fetchEarningsConnections,
    enabled: activeTab === "joined",
  });

  // Auto-join effect for subdomain redirection flow (?join=businessId)
  useEffect(() => {
    const joinId = searchParams.get("join");
    if (joinId) {
      setJustJoinedId(joinId);
      setActiveTab("joined");
      const autoJoin = async () => {
        try {
          toast.loading("Joining affiliate program...", { id: "autojoin" });
          const conn = await joinProgram(joinId);
          if (conn.status === "ACTIVE") {
            toast.success("Joined affiliate program successfully!", { id: "autojoin" });
          } else {
            toast.success("Affiliate program request submitted and is pending approval.", { id: "autojoin" });
          }
          refetch();
          refetchJoined();

          // Clear parameters from the URL
          const newParams = new URLSearchParams(searchParams.toString());
          newParams.delete("join");
          const queryStr = newParams.toString() ? `?${newParams.toString()}` : "";
          router.replace(window.location.pathname + queryStr);
        } catch (err: any) {
          toast.error(err.message || "Failed to auto-join affiliate program", { id: "autojoin" });
        }
      };
      autoJoin();
    }
  }, [searchParams, router, refetch, refetchJoined]);

  const [searchQuery, setSearchQuery] = useState(() => {
    return searchParams.get("search") || searchParams.get("query") || searchParams.get("store") || "";
  });

  useEffect(() => {
    const q = searchParams.get("search") || searchParams.get("query") || searchParams.get("store");
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  const [filterType, setFilterType] = useState("all");
  const [filterMinRate, setFilterMinRate] = useState(0);
  const [sortBy, setSortBy] = useState("quality");
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 12;

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterType, filterMinRate, sortBy, activeTab]);

  // Convert joined connections to MarketplaceStore shape
  const joinedStores: MarketplaceStore[] = useMemo(() => {
    return joinedConnections.map((conn) => {
      let partnerCode = "";
      try {
        const urlObj = new URL(conn.referralLink);
        partnerCode = urlObj.searchParams.get("aff") || "";
      } catch (e) {
        const match = conn.referralLink.match(/[?&]aff=([^&]+)/);
        if (match) partnerCode = match[1];
      }

      let subdomain = "";
      try {
        const urlObj = new URL(conn.referralLink);
        subdomain = urlObj.hostname.split(".")[0];
      } catch (e) { }

      return {
        businessId: conn.businessId,
        storeName: conn.storeName,
        avatarUrl: conn.avatarUrl,
        commissionRate: conn.commissionRate,
        calculationMode: "BEFORE_FEES",
        gmv: conn.totalEarned,
        status: conn.status,
        type: "store",
        partnerCode,
        subdomain,
      };
    });
  }, [joinedConnections]);

  const activeStoresData = activeTab === "explore" ? stores : joinedStores;

  const filteredAndSorted = useMemo(() => {
    let result = [...activeStoresData];
    if (justJoinedId) {
      result = result.filter((s) => s.businessId === justJoinedId);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((s) =>
        (s.storeName || "").toLowerCase().includes(q) ||
        (s.productName || "").toLowerCase().includes(q) ||
        (s.collectionName || "").toLowerCase().includes(q) ||
        (s.subdomain || "").toLowerCase().includes(q)
      );
    }
    if (filterType !== "all") {
      result = result.filter((s) => s.type === filterType);
    }
    if (filterMinRate > 0) {
      result = result.filter((s) => s.commissionRate >= filterMinRate);
    }
    return result.sort((a, b) => {
      if (sortBy === "quality") return (b.qualityScore || 0) - (a.qualityScore || 0);
      if (sortBy === "gmv") return (b.gmv || 0) - (a.gmv || 0);
      if (sortBy === "rate") return (b.commissionRate || 0) - (a.commissionRate || 0);
      if (sortBy === "name") {
        const nameA = (a.type === "product" ? a.productName : a.type === "collection" ? a.collectionName : a.storeName) || "";
        const nameB = (b.type === "product" ? b.productName : b.type === "collection" ? b.collectionName : b.storeName) || "";
        return nameA.localeCompare(nameB);
      }
      return 0;
    });
  }, [activeStoresData, searchQuery, filterType, filterMinRate, sortBy, justJoinedId]);

  const totalPages = Math.ceil(filteredAndSorted.length / cardsPerPage);
  const paginatedStores = useMemo(() => {
    const startIndex = (currentPage - 1) * cardsPerPage;
    return filteredAndSorted.slice(startIndex, startIndex + cardsPerPage);
  }, [filteredAndSorted, currentPage]);

  const onRefresh = async () => {
    if (activeTab === "explore") {
      await refetch();
    } else {
      await refetchJoined();
    }
  };

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-6">
        <button
          onClick={() => setActiveTab("explore")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${activeTab === "explore"
            ? "border-zinc-950 text-zinc-950 dark:border-zinc-200 dark:text-zinc-200"
            : "border-transparent text-zinc-405 hover:text-zinc-600 dark:hover:text-zinc-300"
            }`}
        >
          Explore Programs
        </button>
        <button
          onClick={() => setActiveTab("joined")}
          className={`pb-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${activeTab === "joined"
            ? "border-zinc-950 text-zinc-950 dark:border-zinc-200 dark:text-zinc-200"
            : "border-transparent text-zinc-405 hover:text-zinc-600 dark:hover:text-zinc-300"
            }`}
        >
          Joined Programs
        </button>
      </div>

      <div className="flex flex-col gap-4 p-4 rounded-xl border border-zinc-200 dark:border-white/10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder={activeTab === "explore" ? t("searchPlaceholder") : "Search joined programs..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-zinc-55 dark:bg-zinc-900/50 border border-zinc-300 dark:border-white/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-zinc-400 text-sm text-zinc-950 dark:text-zinc-200"
            />
          </div>
          <div className="flex gap-6 text-xs text-zinc-600 dark:text-zinc-400 font-medium shrink-0 items-center justify-between sm:justify-end">
            <div>
              {activeTab === "explore" ? t("activeStores") : "Joined Programs"}:{" "}
              <span className="text-zinc-900 dark:text-zinc-200 font-semibold">{activeStoresData.length}</span>
            </div>
            {activeTab === "explore" && (
              <div>
                {t("availablePrograms")}:{" "}
                <span className="text-zinc-900 dark:text-zinc-200 font-semibold">{stores.length}</span>
              </div>
            )}
          </div>
        </div>

        {activeTab === "explore" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 ">
                {t("category")}
              </label>
              <Select
                searchable={false}
                value={filterType}
                onChange={(val) => setFilterType(val)}
                className="text-xs"
                options={[
                  { value: "all", label: t("allOffers") },
                  { value: "store", label: t("storewide") },
                  { value: "product", label: t("products") },
                  { value: "collection", label: t("collections") },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 ">
                {t("minCommissionRate")}
              </label>
              <Select
                searchable={false}
                value={filterMinRate.toString()}
                onChange={(val) => setFilterMinRate(Number(val))}
                className="text-xs"
                options={[
                  { value: "0", label: t("anyCommission") },
                  ...[10, 20, 30, 40, 50].map((rate) => ({
                    value: rate.toString(),
                    label: t("commissionOrMore", { rate }),
                  })),
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-semibold text-zinc-400 dark:text-zinc-600 dark:text-zinc-400 ">
                {t("sortBy")}
              </label>
              <Select
                searchable={false}
                value={sortBy}
                onChange={(val) => setSortBy(val)}
                className="text-xs"
                options={[
                  { value: "quality", label: t("sortQuality") },
                  { value: "gmv", label: t("sortGmv") },
                  { value: "rate", label: t("sortRate") },
                  { value: "name", label: t("sortName") },
                ]}
              />
            </div>
          </div>
        )}
      </div>

      {justJoinedId && (
        <div className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-xl text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-zinc-600 dark:text-zinc-400">
              Showing affiliate programs for the store you joined.
            </span>
          </div>
          <button
            onClick={() => setJustJoinedId(null)}
            className="text-zinc-900 dark:text-zinc-200 font-bold hover:underline cursor-pointer"
          >
            Show All Programs
          </button>
        </div>
      )}

      {activeTab === "joined" && loadingJoined && joinedStores.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-600 gap-2">
          <RefreshCw className="w-6 h-6 animate-spin text-current" />
          <span className="text-xs">Loading joined programs...</span>
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-zinc-200 dark:border-white/10 rounded-xl">
          <Globe className="w-12 h-12 text-zinc-400 mx-auto mb-4" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-200">
            {activeTab === "explore" ? t("noProgramsTitle") : "No Joined Programs"}
          </h3>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 dark:text-zinc-500 max-w-sm mx-auto mt-2">
            {activeTab === "explore" ? t("noProgramsDesc") : "You haven't joined any merchant affiliate programs yet."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {paginatedStores.map((store) => (
            <MarketplaceCard
              key={store.productId ? `${store.businessId}-prod-${store.productId}` : store.collectionId ? `${store.businessId}-coll-${store.collectionId}` : store.businessId}
              store={store}
              onRefresh={onRefresh}
            />
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 pt-6">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50/50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          >
            {t("previous")}
          </button>
          <div className="flex items-center space-x-1">
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentPage(idx + 1)}
                className={`w-8 h-8 rounded-lg text-xs font-medium flex items-center justify-center transition-all ${idx + 1 === currentPage
                  ? "bg-zinc-950 text-zinc-200 dark:bg-zinc-200 dark:text-zinc-950"
                  : "border border-transparent hover:border-zinc-200 dark:hover:border-white/5 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-900"
                  }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50/50 dark:hover:bg-zinc-900 transition-colors disabled:opacity-50 disabled:cursor-not-allowed active:scale-95"
          >
            {t("next")}
          </button>
        </div>
      )}
    </div>
  );
}
