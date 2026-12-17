import { DashboardTabs, type TabId } from "./dashboard-tabs.client";
import { TimeframeFilter } from "./timeframe-filter.client";
import { ProductFilter } from "./product-filter.client";
import { ProductTypeFilter } from "./product-type-filter.client";

interface DashboardFiltersProps {
  timeframe: string;
  activeTab: TabId;
}

export function DashboardFilters({ timeframe, activeTab }: DashboardFiltersProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <DashboardTabs activeTab={activeTab} />
      </div>
      <div className="flex flex-wrap items-center gap-3 mt-8 -mb-4">
        {activeTab !== "breakdown" && activeTab !== "retention" && <TimeframeFilter tabKey={activeTab} defaultTimeframe={activeTab === "customers" ? "allTime" : "30d"} />}
        <ProductFilter />
        {(activeTab === "customers" || activeTab === "breakdown" || activeTab === "retention") && <ProductTypeFilter />}
      </div>
    </div>
  );
}
