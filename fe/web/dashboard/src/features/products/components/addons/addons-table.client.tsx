"use client";

import { useState, useMemo } from "react";
import { apiFetch } from "@/lib/api";
import { Layers, MoreVertical, Loader2 } from "lucide-react";
import { Link, useRouter } from "@/i18n/routing";
import { useTranslations, useLocale } from "next-intl";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Select } from "@/components/ui/Select";
import { useDataTable, PaginatedDataTable, DataTableViewOptions, ColumnDef, ActionMenu } from "@/components/ui/data-table";
import LiveModeGuard from "@/components/auth/LiveModeGuard";
import { toast } from "sonner";
import { useUser } from "@/context/UserContext";
import { getCurrencyDivisor } from "@/lib/currencies";

const INITIAL_COLUMNS_CONFIG = [
  { id: 'name', label: 'Name', align: 'left' as const },
  { id: 'description', label: 'Description', align: 'left' as const },
  { id: 'price', label: 'Pricing', align: 'center' as const },
  { id: 'taxCategory', label: 'Tax Category', align: 'center' as const },
  { id: 'actions', label: 'Actions', align: 'right' as const, hideMenu: true }
];

interface AddonsTableProps {
  initialAddons: any[];
}

export function AddonsTable({ initialAddons }: AddonsTableProps) {
  const [addons, setAddons] = useState<any[]>(initialAddons);
  const t = useTranslations('addons');
  const locale = useLocale();
  const router = useRouter();
  const { isLive, user } = useUser();

  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchQuery, setSearchQuery] = useState("");
  const tableState = useDataTable({ initialColumns: INITIAL_COLUMNS_CONFIG, initialSort: { key: 'name', direction: 'asc' } });

  const [isEditColumnsOpen, setIsEditColumnsOpen] = useState(false);
  const [isCopyModalOpen, setIsCopyModalOpen] = useState(false);
  const [selectedAddon, setSelectedAddon] = useState<any>(null);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number, left: number } | null>(null);

  // Live business selection states
  const [liveBusinesses, setLiveBusinesses] = useState<any[]>([]);
  const [selectedLiveBusinessId, setSelectedLiveBusinessId] = useState<string>("");
  const [isFetchingLiveBusinesses, setIsFetchingLiveBusinesses] = useState(false);
  const [liveFetchError, setLiveFetchError] = useState<string | null>(null);

  const fetchAddons = async () => {
    try {
      const data = await apiFetch("/products/all-addons/list");
      setAddons(data);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchLiveBusinesses = async () => {
    setIsFetchingLiveBusinesses(true);
    setLiveFetchError(null);
    try {
      const getCookie = (name: string) => {
        if (typeof document === 'undefined') return undefined;
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop()?.split(';').shift();
        if (typeof localStorage !== 'undefined') {
          return localStorage.getItem(name) || undefined;
        }
        return undefined;
      };

      const liveToken = getCookie('solifyn_token_live');
      if (!liveToken) {
        throw new Error("You must be logged in to Live Mode to copy addons.");
      }

      const liveUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';

      const liveMeData = await apiFetch("/auth/me", {
        baseUrl: liveUrl,
        isPublic: true,
        headers: {
          Authorization: `Bearer ${liveToken}`
        }
      }) as any;

      const businesses = liveMeData?.businesses || [];
      setLiveBusinesses(businesses);

      if (businesses.length === 0) {
        throw new Error("No businesses found on your Live environment. Please create one on Live Mode first.");
      }

      // Auto-select match by Whop ID if exists, otherwise default to first
      const targetWhopId = user?.whopId;
      const match = businesses.find((b: any) => b.whopId === targetWhopId);
      if (match) {
        setSelectedLiveBusinessId(match.id);
      } else {
        setSelectedLiveBusinessId(businesses[0].id);
      }
    } catch (err: any) {
      console.error(err);
      setLiveFetchError(err?.message || "Failed to fetch Live businesses.");
      setLiveBusinesses([]);
      setSelectedLiveBusinessId("");
    } finally {
      setIsFetchingLiveBusinesses(false);
    }
  };

  const handleCopyToLive = (addon: any) => {
    setSelectedAddon(addon);
    setIsCopyModalOpen(true);
    setActiveDropdown(null);
    fetchLiveBusinesses();
  };

  const onConfirmCopyToLive = async () => {
    if (!selectedAddon) return;
    if (!selectedLiveBusinessId) {
      toast.error("Please select a target Live business.");
      return;
    }
    setIsActionLoading(true);
    try {
      // Get live environment tokens and active business ID from cookies or localStorage
      const getCookie = (name: string) => {
        if (typeof document === 'undefined') return undefined;
        const value = `; ${document.cookie}`;
        const parts = value.split(`; ${name}=`);
        if (parts.length === 2) return parts.pop()?.split(';').shift();
        if (typeof localStorage !== 'undefined') {
          return localStorage.getItem(name) || undefined;
        }
        return undefined;
      };

      const liveToken = getCookie('solifyn_token_live');
      if (!liveToken) {
        throw new Error("You must be logged in to Live Mode to copy addons.");
      }

      const liveUrl = process.env.NEXT_PUBLIC_API_URL_LIVE || 'http://localhost:8000';

      const liveBusinessId = selectedLiveBusinessId;

      const fullAddon = await apiFetch(`/products/${selectedAddon.id}`);
      const { id, createdAt, updatedAt, ...copyData } = fullAddon;

      // Prune fields that are not part of CreateProductDto or are environment-specific database IDs
      const allowedKeys = [
        'name', 'description', 'price', 'currency', 'imageUrl', 'taxCategory',
        'pricingType', 'discount', 'hasLicenseKey', 'hasDigitalDelivery',
        'hasGithubAccess', 'githubRepo', 'githubPermission', 'hasDiscordAccess',
        'discordGuildId', 'discordRoleId', 'hasFramerAccess', 'framerTemplateId',
        'isTaxInclusive', 'digitalLink', 'instructions', 'activationLimit',
        'activationMessage', 'expiryValue', 'expiryUnit',
        'billingPeriod', 'trialPeriodDays', 'expirationDays', 'statementDescriptor',
        'payWhatYouWant', 'metadata', 'customFields', 'stock', 'isListed', 'isFree',
        'licenseKey'
      ];

      const prunedData: Record<string, any> = {};
      for (const key of allowedKeys) {
        if (copyData[key] !== undefined && copyData[key] !== null) {
          prunedData[key] = copyData[key];
        }
      }

      // Ensure pricing/numeric values are correctly typed as numbers, or deleted if empty to conform to DTO constraints
      const numericKeys = [
        'price', 'discount', 'activationLimit', 'billingPeriod', 'trialPeriodDays', 'expirationDays', 'stock'
      ];

      for (const key of numericKeys) {
        if (prunedData[key] !== undefined && prunedData[key] !== null && prunedData[key] !== '') {
          prunedData[key] = Number(prunedData[key]);
        } else {
          delete prunedData[key];
        }
      }

      const headers: Record<string, string> = {
        'Authorization': `Bearer ${liveToken}`,
        'x-business-id': liveBusinessId
      };

      await apiFetch("/products", {
        method: "POST",
        body: prunedData,
        baseUrl: liveUrl,
        headers
      });

      toast.success("Addon copied to Live Mode successfully!");
      setIsCopyModalOpen(false);
      // Reset state
      setLiveBusinesses([]);
      setSelectedLiveBusinessId("");
      setLiveFetchError(null);
    } catch (error: any) {
      console.error(error);
      toast.error(error?.message || "Failed to copy addon to Live Mode");
    } finally {
      setIsActionLoading(false);
      setSelectedAddon(null);
    }
  };

  const filteredAddons = useMemo(() => {
    return addons.filter(addon => {
      const addonName = addon.name?.toLowerCase() || "";
      const addonDesc = addon.description?.toLowerCase() || "";
      const query = searchQuery.toLowerCase();
      return addonName.includes(query) || addonDesc.includes(query);
    });
  }, [addons, searchQuery]);

  const paginatedAddons = filteredAddons.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

  const columns: ColumnDef<any>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
    id: col.id,
    label: t(`columns.${col.id}`),
    align: col.align,
    hideMenu: col.hideMenu,
    renderCell: (addon: any) => {
      const editUrl = `/products/addons/edit/${addon.id}`;

      if (col.id === 'name') return (
        <Link href={editUrl} className="flex items-center gap-4 group/item">
          {addon.imageUrl ? (
            <img src={addon.imageUrl} alt={addon.name} className="w-10 h-10 object-cover rounded-lg border border-zinc-200 dark:border-zinc-800" />
          ) : (
            <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-850 flex items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-455 dark:text-zinc-600">
              <Layers className="w-5 h-5" />
            </div>
          )}
          <div className="text-zinc-900 dark:text-zinc-200 font-medium truncate group-hover/item:text-black dark:group-hover/item:text-zinc-200 transition-colors">
            {addon.name}
          </div>
        </Link>
      );
      if (col.id === 'description') return (
        <span className="text-zinc-650 dark:text-zinc-405 truncate max-w-xs block">
          {addon.description || "—"}
        </span>
      );
      if (col.id === 'price') return (
        <span className="text-zinc-900 dark:text-zinc-200 font-medium">
          {Number(addon.price || 0).toLocaleString(locale || 'en-US', {
            style: 'currency',
            currency: addon.currency || 'USD',
          })}
        </span>
      );
      if (col.id === 'taxCategory') {
        const categoriesMap: any = {
          saas: "SaaS",
          digital_products: "Digital products",
          physical_products: "Physical products",
          service: "Services"
        };
        return (
          <span className="text-zinc-650 dark:text-zinc-405 text-sm">
            {categoriesMap[addon.taxCategory] || addon.taxCategory || "Digital products"}
          </span>
        );
      }
      if (col.id === 'actions') return (
        <div className="flex items-center justify-end gap-2 pr-2">
          <div className="relative">
            <button
              onClick={(e) => {
                e.preventDefault();
                const rect = e.currentTarget.getBoundingClientRect();
                setDropdownPosition({ top: rect.bottom, left: rect.right });
                setActiveDropdown(activeDropdown === addon.id ? null : addon.id);
              }}
              className="p-2 text-zinc-650 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-105 dark:hover:bg-zinc-800 rounded-lg transition-all"
            >
              <MoreVertical className="w-4 h-4" />
            </button>

            <ActionMenu
              isOpen={activeDropdown === addon.id}
              onClose={() => setActiveDropdown(null)}
              position={dropdownPosition}
              items={[
                { label: t('actions.edit'), href: editUrl },
                {
                  label: t('actions.duplicate'),
                  onClick: () => router.push(`/products/addons/create?duplicateFrom=${addon.id}`)
                },
                ...(!isLive ? [{
                  label: t('actions.copyToLive'),
                  onClick: () => handleCopyToLive(addon)
                }] : [])
              ]}
            />
          </div>
        </div>
      );
      return null;
    }
  }));

  return (
    <LiveModeGuard>
      <div className="space-y-8 pb-20 pt-6  max-w-8xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-200 tracking-tight">{t('title')}</h1>
            <p className="text-sm text-zinc-605 dark:text-zinc-405">{t('description')}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 bg-transparent border border-zinc-200 dark:border-zinc-800 rounded-lg text-sm text-zinc-900 dark:text-zinc-200 outline-none focus:ring-1 focus:ring-zinc-400 w-full sm:w-64"
            />
            <DataTableViewOptions
              columns={INITIAL_COLUMNS_CONFIG.map(col => ({ ...col, label: t(`columns.${col.id}`) }))}
              visibleColumns={tableState.visibleColumns}
              onToggleVisibility={tableState.toggleVisibility}
              isOpen={isEditColumnsOpen}
              onToggleOpen={() => setIsEditColumnsOpen(!isEditColumnsOpen)}
              onClose={() => setIsEditColumnsOpen(false)}
              bt={(key) => key.startsWith('actions.') ? t(key) : key}
              align="left"
            />
          </div>
          <Link
            href="/products/addons/create"
            className="inline-flex items-center justify-center px-4 py-2 bg-[#111] dark:bg-zinc-50 hover:bg-zinc-800 dark:hover:bg-zinc-200 text-zinc-200 dark:text-black font-medium rounded-lg transition-all active:scale-95 w-full sm:w-auto text-center"
          >
            {t('createAddon')}
          </Link>
        </div>

        <PaginatedDataTable
          data={paginatedAddons}
          columns={columns}
          tableState={tableState}
          emptyText={t('emptyText')}
          emptyIcon={<Layers className="w-6 h-6 opacity-80" />}
          getKey={(c) => c.id}
          bt={(label: string) => label}
          pagination={{
            pageSize,
            setPageSize,
            pageNumber,
            setPageNumber,
            totalCount: filteredAddons.length
          }}
        />

        <ConfirmModal
          isOpen={isCopyModalOpen}
          onClose={() => {
            setIsCopyModalOpen(false);
            setLiveBusinesses([]);
            setSelectedLiveBusinessId("");
            setLiveFetchError(null);
          }}
          onConfirm={onConfirmCopyToLive}
          title={t('modal.copyTitle')}
          description={
            <div className="mt-3 space-y-4 text-left">
              <p className="text-zinc-650 dark:text-zinc-400 text-sm">
                {t('modal.copyDesc', { name: selectedAddon?.name })}
              </p>

              {isFetchingLiveBusinesses && (
                <div className="flex items-center justify-center py-4 gap-2 text-zinc-500 dark:text-zinc-400 text-sm">
                  <Loader2 className="w-4 h-4 animate-spin text-zinc-600 dark:text-zinc-400" />
                  <span>Fetching Live businesses...</span>
                </div>
              )}

              {!isFetchingLiveBusinesses && liveFetchError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-xs leading-relaxed">
                  {liveFetchError}
                </div>
              )}

              {!isFetchingLiveBusinesses && !liveFetchError && liveBusinesses.length > 0 && (
                <div className="space-y-1.5">
                  <label className="text-zinc-500 dark:text-zinc-400">
                    Target Business (Live Mode)
                  </label>
                  <Select
                    options={liveBusinesses.map((b) => {
                      const isMatch = b.whopId === user?.whopId;
                      return {
                        label: `${b.title}${isMatch ? " (Current Whop Match)" : ""}`,
                        value: b.id,
                        searchLabel: b.title
                      };
                    })}
                    value={selectedLiveBusinessId}
                    onChange={(val) => setSelectedLiveBusinessId(val)}
                    searchable={true}
                    placeholder="Select a live business..."
                    className="mt-2"
                  />
                </div>
              )}
            </div>
          }
          confirmText={t('modal.copyConfirm')}
          isLoading={isActionLoading}
          confirmDisabled={isFetchingLiveBusinesses || !!liveFetchError || !selectedLiveBusinessId}
        />
      </div>
    </LiveModeGuard>
  );
}
