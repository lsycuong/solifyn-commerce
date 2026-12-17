
import { getTranslations } from "next-intl/server";
import { apiFetch, isRedirectError } from "@/lib/api-server";
import { Globe } from "lucide-react";
import { MarketplaceGrid } from "./marketplace-grid.client";
import { MarketplaceStore } from "../../types";

export async function MarketplaceContainer() {
  const t = await getTranslations("Affiliate.marketplace");
  let stores: MarketplaceStore[] = [];

  try {
    stores = await apiFetch("/affiliate/marketplace");
  } catch (err: any) {
    if (isRedirectError(err)) throw err;
    console.error("Failed to fetch marketplace stores on server:", err);
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-200">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-200 flex items-center gap-2.5">
          <Globe className="w-7 h-7 text-zinc-600 dark:text-zinc-400" />
          {t("title")}
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400 dark:text-zinc-400 text-sm md:text-base max-w-3xl">
          {t("subtitle")}
        </p>
      </div>

      <MarketplaceGrid initialStores={stores} />
    </div>
  );
}
