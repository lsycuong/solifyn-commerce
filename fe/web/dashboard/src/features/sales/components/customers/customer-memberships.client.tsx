import { useState, useEffect, useRef, useMemo } from "react";
import { apiFetch } from "@/lib/api";
import { useTranslations } from "next-intl";
import { useDataTable, PaginatedDataTable, ColumnDef } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CreditCard, Loader2, MoreHorizontal, RefreshCw, Search, LayoutGrid, Repeat, Filter } from "lucide-react";
import { ActionMenu } from "@/components/ui/data-table/ActionMenu";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { FilterDropdown, FilterActions } from "@/components/ui/FilterDropdown";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/routing";
import { CopyButton } from "@/components/ui/CopyButton";

const INITIAL_COLUMNS_CONFIG = [
  { id: 'id', label: 'table.membershipId', align: 'left' as const },
  { id: 'product', label: 'table.product', align: 'left' as const },
  { id: 'price', label: 'table.price', align: 'left' as const },
  { id: 'type', label: 'table.type', align: 'left' as const },
  { id: 'status', label: 'table.status', align: 'center' as const },
  { id: 'billing_type', label: 'table.billing', align: 'left' as const },
  { id: 'expiration', label: 'table.expiration', align: 'left' as const },
  { id: 'joined_at', label: 'table.date', align: 'left' as const },
  { id: 'actions', label: 'table.actions', align: 'right' as const },
];

export default function CustomerMemberships({ customerId }: { customerId: string }) {
  const t = useTranslations('Customers');
  const router = useRouter();
  const [allMemberships, setAllMemberships] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [internalStatusFilter, setInternalStatusFilter] = useState("all");
  const [billingTypeFilter, setBillingTypeFilter] = useState("all");
  const [internalBillingTypeFilter, setInternalBillingTypeFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number, left: number } | null>(null);
  const [performingAction, setPerformingAction] = useState<string | null>(null);
  const [modalConfig, setModalConfig] = useState<{
    type: 'cancel_at_renewal' | 'cancel_immediately' | 'add_free_days' | 'pause' | 'resume' | null;
    membershipId: string | null;
  }>({ type: null, membershipId: null });
  const [freeDaysInput, setFreeDaysInput] = useState<string>("30");
  const [selectedMembership, setSelectedMembership] = useState<any | null>(null);

  const tableState = useDataTable({ initialColumns: INITIAL_COLUMNS_CONFIG, initialSort: { key: 'joined_at', direction: 'desc' } });

  const fetchInProgress = useRef(false);

  const fetchMemberships = async () => {
    if (fetchInProgress.current) return;
    fetchInProgress.current = true;
    setLoading(true);

    try {
      // Fetch everything at once for frontend filtering
      const res = await apiFetch(`/subscriptions?customerId=${customerId}`);
      setAllMemberships(res.items || []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      fetchInProgress.current = false;
    }
  };

  const processedMemberships = useMemo(() => {
    let result = [...allMemberships];

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(m =>
        m.id.toLowerCase().includes(q) ||
        m.product?.title?.toLowerCase().includes(q)
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter(m => {
        const displayStatus = m.payment_collection_paused ? 'paused' : m.status;
        return displayStatus === statusFilter;
      });
    }

    // Billing type filter
    if (billingTypeFilter !== 'all') {
      result = result.filter(m => {
        const isRecurring = !!m.renewal_period_end;
        return billingTypeFilter === 'recurring' ? isRecurring : !isRecurring;
      });
    }

    const total = result.length;
    const paginated = result.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    return { items: paginated, totalCount: total };
  }, [allMemberships, searchQuery, statusFilter, billingTypeFilter, pageNumber, pageSize]);

  const performAction = async (membershipId: string, action: string, data?: any) => {
    setPerformingAction(membershipId);
    try {
      await apiFetch(`/subscriptions/${membershipId}/${action}`, {
        method: 'POST',
        body: JSON.stringify(data || {})
      });
      toast.success(t('membership.actionSuccess'));
      fetchMemberships();
    } catch (error: any) {
      toast.error(error.message || t('membership.actionError'));
    } finally {
      setPerformingAction(null);
    }
  };

  useEffect(() => {
    fetchMemberships();
  }, [customerId]);

  const columns: ColumnDef<any>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
    id: col.id,
    label: col.label,
    align: col.align as 'left' | 'center' | 'right',
    renderCell: (item: any) => {
      if (col.id === 'id') return (
        <div className="flex items-center gap-1.5 group/copy">
          <Link
            href={`/sales/subscriptions/${item.id}`}
            className="text-zinc-950 dark:text-zinc-200 underline decoration-dashed underline-offset-4 hover:text-zinc-600 dark:hover:text-zinc-400 transition-colors font-mono text-sm"
          >
            {item.id}
          </Link>
          <CopyButton value={item.id} />
        </div>
      );
      if (col.id === 'product') return (
        <div className="flex items-center gap-3">
          <Link
            href={`/products/${item.productId || item.product?.id}`}
            className="underline decoration-dashed underline-offset-4 text-zinc-655 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-200 truncate max-w-[180px]"
          >
            {item.product?.title || item.productId || item.product?.id || "Unknown Product"}
          </Link>
        </div>
      );
      if (col.id === 'price') {
        const val = item.price !== undefined && item.price !== null ? item.price : item.amount;
        return (
          <span className="text-zinc-900 dark:text-zinc-200 tracking-tight">
            {val !== undefined && val !== null ? (
              Number(val).toLocaleString('en-US', {
                style: 'currency',
                currency: item.currency || 'USD'
              })
            ) : (
              "—"
            )}
          </span>
        );
      }
      if (col.id === 'type') {
        const type = (item.type || (item.renewal_period_end ? 'renewal' : 'one_time')).toLowerCase();
        const isSubscription = type === 'renewal' || type === 'subscription';
        const isUsage = type === 'usage_based' || type === 'usage';

        let badgeClasses = "bg-blue-50 text-blue-700 border border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20";
        let label = t('membership.oneTime') || "One-time";

        if (isSubscription) {
          badgeClasses = "bg-purple-50 text-purple-700 border border-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:border-purple-500/20";
          label = t('membership.recurring') || "Recurring";
        } else if (isUsage) {
          badgeClasses = "bg-red-50 text-red-700 border border-red-100 dark:bg-red-500/10 dark:text-red-400 dark:border-red-500/20";
          label = t('membership.usage') || "Usage-based";
        }

        return (
          <span className={`px-2 py-0.5 rounded-md border text-xs whitespace-nowrap ${badgeClasses}`}>
            {label}
          </span>
        );
      }
      if (col.id === 'status') {
        let displayStatus = item.payment_collection_paused ? 'paused' : item.status;
        let combinedLabel = null;

        if (item.cancel_at_period_end && item.renewal_period_end && item.status !== 'canceled') {
          const end = new Date(item.renewal_period_end);
          const now = new Date();
          const diff = end.getTime() - now.getTime();
          if (diff > 0) {
            const days = Math.floor(diff / (1000 * 60 * 60 * 24));
            const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const timeText = days > 0 ? `${days}d ${hours}h` : `${hours}h`;

            displayStatus = 'canceling';
            combinedLabel = t('membership.cancelingIn', { time: timeText });
          }
        }

        return (
          <StatusBadge status={displayStatus} t={t}>
            {combinedLabel}
          </StatusBadge>
        );
      }
      if (col.id === 'joined_at') return (
        <DetailedDate date={item.joined_at || item.created_at} />
      );
      if (col.id === 'expiration') return item.renewal_period_end ? (
        <DetailedDate date={item.renewal_period_end} />
      ) : (
        <span className="text-zinc-400">—</span>
      );
      if (col.id === 'billing_type') {
        if (!item.renewal_period_end) {
          return <span className="text-zinc-600 dark:text-zinc-300 ">{t('membership.oneTime')}</span>;
        }
        const end = new Date(item.renewal_period_end);
        const now = new Date();
        const diff = end.getTime() - now.getTime();

        if (diff <= 0) return <span className="text-red-500 ">{t('membership.expired')}</span>;

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

        const timeText = days > 0 ? `${days}d ${hours}h` : `${hours}h`;
        return (
          <div className="flex flex-col">
            <span className="text-blue-600 dark:text-blue-400 ">{t('membership.recurring')}</span>
            <span className="text-zinc-600 dark:text-zinc-300">{t('membership.renewsIn', { time: timeText })}</span>
          </div>
        );
      }
      if (col.id === 'actions') {
        return (
          <div className="relative flex justify-end">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const rect = e.currentTarget.getBoundingClientRect();
                setMenuPosition({ top: rect.bottom, left: rect.right });
                setOpenMenuId(openMenuId === item.id ? null : item.id);
              }}
              disabled={performingAction === item.id}
              className="p-1.5 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-md transition-colors"
            >
              {performingAction === item.id ? (
                <Loader2 className="w-4 h-4 animate-spin text-zinc-400" />
              ) : (
                <MoreHorizontal className="w-4 h-4 text-zinc-400" />
              )}
            </button>
            <ActionMenu
              isOpen={openMenuId === item.id}
              onClose={() => setOpenMenuId(null)}
              position={menuPosition}
              items={[
                {
                  label: t('membership.actions.view'),
                  onClick: () => {
                    router.push(`/sales/subscriptions/${item.id}`);
                  }
                },
                ...(item.renewal_period_end ? [
                  {
                    label: t('membership.actions.addFreeDays'),
                    onClick: () => {
                      setModalConfig({ type: 'add_free_days', membershipId: item.id });
                    }
                  },
                  {
                    label: t('membership.actions.pause'),
                    disabled: item.payment_collection_paused,
                    onClick: () => {
                      setSelectedMembership(item);
                      setModalConfig({ type: 'pause', membershipId: item.id });
                    }
                  },
                  {
                    label: t('membership.actions.resume'),
                    disabled: !item.payment_collection_paused,
                    onClick: () => {
                      setSelectedMembership(item);
                      setModalConfig({ type: 'resume', membershipId: item.id });
                    }
                  },
                  {
                    label: t('membership.actions.uncancel'),
                    disabled: !item.cancel_at_period_end,
                    onClick: () => performAction(item.id, 'uncancel')
                  },
                  {
                    label: t('membership.actions.cancelAtRenewal'),
                    variant: 'destructive' as const,
                    disabled: item.status === 'canceled' || item.cancel_at_period_end,
                    onClick: () => {
                      setSelectedMembership(item);
                      setModalConfig({ type: 'cancel_at_renewal', membershipId: item.id });
                    }
                  },
                  {
                    label: t('membership.actions.cancelImmediately'),
                    variant: 'destructive' as const,
                    disabled: item.status === 'canceled',
                    onClick: () => {
                      setSelectedMembership(item);
                      setModalConfig({ type: 'cancel_immediately', membershipId: item.id });
                    }
                  }
                ] : [])
              ]}
            />
          </div>
        );
      }
      return null;
    }
  }));

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="text-lg text-zinc-900 dark:text-zinc-200">
          {t('membership.title')}
        </h3>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 w-full sm:w-auto">
          <div className="relative group w-full sm:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-zinc-900 dark:group-focus-within:text-zinc-200 transition-colors" />
            <input
              type="text"
              placeholder={t('searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchMemberships()}
              className="pl-9 pr-4 py-2 bg-zinc-100 dark:bg-zinc-200/5 border border-transparent focus:border-zinc-200 dark:focus:border-white/10 rounded-lg w-full sm:w-64 transition-all focus:bg-white dark:focus:bg-black outline-none text-sm"
            />
          </div>
          <div className="w-full sm:w-auto flex justify-end">
            <FilterDropdown
              isOpen={isFilterOpen}
              onClose={() => setIsFilterOpen(false)}
              onToggle={() => setIsFilterOpen(!isFilterOpen)}
              hasActiveFilters={statusFilter !== "all" || billingTypeFilter !== "all"}
              label={t('actions.filters')}
              width="w-full sm:w-[380px]"
            >
            <div className="w-full max-h-[320px] overflow-y-auto pr-1">
              <div className="space-y-5">
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1 bg-zinc-100 dark:bg-zinc-200/5 rounded text-zinc-600 dark:text-zinc-300">
                      <LayoutGrid className="w-3 h-3" />
                    </div>
                    <h4 className=" text-zinc-400 ">
                      {t('table.status')}
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {["all", "active", "trialing", "past_due", "canceled", "paused"].map((s) => {
                      const isActive = internalStatusFilter === s;
                      return (
                        <label
                          key={s}
                          className={`
                            flex items-center gap-2 cursor-pointer p-1.5 rounded-md border transition-all
                            ${isActive
                              ? "bg-zinc-950 border-zinc-950 text-zinc-200 dark:bg-zinc-200 dark:border-zinc-200 dark:text-black "
                              : "bg-transparent border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"}
                          `}
                        >
                          <input
                            type="radio"
                            name="membership_status"
                            checked={isActive}
                            onChange={() => setInternalStatusFilter(s)}
                            className="hidden"
                          />
                          <span className=" truncate">
                            {s === 'all' ? t('membership.allStatuses') : (t(`status.${s}`) || s)}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="h-px bg-zinc-100 dark:bg-zinc-200/5" />

                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <div className="p-1 bg-zinc-100 dark:bg-zinc-200/5 rounded text-zinc-600 dark:text-zinc-300">
                      <Repeat className="w-3 h-3" />
                    </div>
                    <h4 className=" text-zinc-400 ">
                      {t('table.billing')}
                    </h4>
                  </div>
                  <div className="space-y-1.5">
                    {[
                      { id: 'all', label: t('membership.allTypes'), icon: LayoutGrid },
                      { id: 'recurring', label: t('membership.recurring'), icon: Repeat },
                      { id: 'one_time', label: t('membership.oneTime'), icon: CreditCard }
                    ].map((b) => {
                      const isActive = internalBillingTypeFilter === b.id;
                      return (
                        <label
                          key={b.id}
                          className={`
                            flex items-center justify-between cursor-pointer p-1.5 rounded-md border transition-all
                            ${isActive
                              ? "bg-zinc-950 border-zinc-950 text-zinc-200 dark:bg-zinc-200 dark:border-zinc-200 dark:text-black "
                              : "bg-transparent border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5"}
                          `}
                        >
                          <div className="flex items-center gap-2">
                            <b.icon className={`w-3 h-3 ${isActive ? "opacity-100" : "opacity-50"}`} />
                            <span className="">{b.label}</span>
                          </div>
                          <input
                            type="radio"
                            name="billing_type_filter"
                            checked={isActive}
                            onChange={() => setInternalBillingTypeFilter(b.id)}
                            className="hidden"
                          />
                          {isActive && <div className="w-1 h-1 rounded-full bg-white dark:bg-black" />}
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <FilterActions
              onClear={() => {
                setInternalStatusFilter("all");
                setInternalBillingTypeFilter("all");
                setStatusFilter("all");
                setBillingTypeFilter("all");
                setIsFilterOpen(false);
              }}
              onApply={() => {
                setStatusFilter(internalStatusFilter);
                setBillingTypeFilter(internalBillingTypeFilter);
                setIsFilterOpen(false);
                setPageNumber(1);
              }}
              clearLabel={t('actions.clear')}
              applyLabel={t('actions.filter')}
            />
          </FilterDropdown>
          </div>
        </div>
      </div>

      <PaginatedDataTable
        data={processedMemberships.items}
        columns={columns}
        tableState={tableState}
        loading={loading}
        loadingText={t('details.loading')}
        emptyText={t('membership.noMemberships')}
        emptyIcon={<CreditCard className="w-6 h-6" />}
        getKey={(item) => item.id}
        bt={(key) => key === '' ? '' : t(key, { defaultValue: key })}
        pagination={{
          pageSize,
          setPageSize,
          pageNumber,
          setPageNumber,
          totalCount: processedMemberships.totalCount
        }}
      />

      <ConfirmModal
        isOpen={modalConfig.type === 'cancel_at_renewal'}
        onClose={() => setModalConfig({ type: null, membershipId: null })}
        onConfirm={async () => {
          if (modalConfig.membershipId) {
            await performAction(modalConfig.membershipId, 'cancel', { cancellation_mode: 'at_period_end' });
            setModalConfig({ type: null, membershipId: null });
          }
        }}
        title={t('membership.prompts.cancelAtRenewalTitle') || t('membership.actions.cancelAtRenewal')}
        description={
          <div className="space-y-2">
            <p>{t('membership.prompts.cancelAtRenewalConfirm')}</p>
            {selectedMembership?.renewal_period_end && (
              <p className="text-xs text-amber-600 dark:text-amber-400 ">
                {t('membership.prompts.cancelTimeWarning', {
                  time: (() => {
                    const end = new Date(selectedMembership.renewal_period_end);
                    const now = new Date();
                    const diff = end.getTime() - now.getTime();
                    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                    return days > 0 ? `${days}d ${hours}h` : `${hours}h`;
                  })()
                })}
              </p>
            )}
          </div>
        }
        isDestructive
        isLoading={!!performingAction}
      />

      <ConfirmModal
        isOpen={modalConfig.type === 'cancel_immediately'}
        onClose={() => setModalConfig({ type: null, membershipId: null })}
        onConfirm={async () => {
          if (modalConfig.membershipId) {
            await performAction(modalConfig.membershipId, 'cancel', { cancellation_mode: 'immediate' });
            setModalConfig({ type: null, membershipId: null });
          }
        }}
        title={t('membership.prompts.cancelImmediatelyTitle') || t('membership.actions.cancelImmediately')}
        description={t('membership.prompts.cancelImmediatelyConfirm')}
        isDestructive
        isLoading={!!performingAction}
      />

      <ConfirmModal
        isOpen={modalConfig.type === 'add_free_days'}
        onClose={() => setModalConfig({ type: null, membershipId: null })}
        onConfirm={async () => {
          if (modalConfig.membershipId && freeDaysInput && !isNaN(parseInt(freeDaysInput))) {
            await performAction(modalConfig.membershipId, 'add_free_days', { free_days: parseInt(freeDaysInput) });
            setModalConfig({ type: null, membershipId: null });
          }
        }}
        title={t('membership.actions.addFreeDays')}
        description={
          <div className="space-y-3 pt-2 text-left">
            <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400">
              {t('membership.prompts.addFreeDays')}
            </p>
            <input
              type="number"
              value={freeDaysInput}
              onChange={(e) => setFreeDaysInput(e.target.value)}
              className="w-full px-4 py-2.5 bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
              placeholder="e.g. 30"
              autoFocus
              min={1}
              max={1095}
            />
          </div>
        }
        confirmText={t('membership.actions.addFreeDays')}
        isLoading={!!performingAction}
        confirmDisabled={!freeDaysInput || isNaN(parseInt(freeDaysInput))}
      />

      <ConfirmModal
        isOpen={modalConfig.type === 'pause'}
        onClose={() => setModalConfig({ type: null, membershipId: null })}
        onConfirm={async () => {
          if (modalConfig.membershipId) {
            await performAction(modalConfig.membershipId, 'pause', { void_payments: false });
            setModalConfig({ type: null, membershipId: null });
          }
        }}
        title={t('membership.actions.pause')}
        description={t('membership.prompts.pauseConfirm')}
        isLoading={!!performingAction}
      />

      <ConfirmModal
        isOpen={modalConfig.type === 'resume'}
        onClose={() => setModalConfig({ type: null, membershipId: null })}
        onConfirm={async () => {
          if (modalConfig.membershipId) {
            await performAction(modalConfig.membershipId, 'resume');
            setModalConfig({ type: null, membershipId: null });
          }
        }}
        title={t('membership.actions.resume')}
        description={t('membership.prompts.resumeConfirm')}
        isLoading={!!performingAction}
      />
    </div>
  );
}
