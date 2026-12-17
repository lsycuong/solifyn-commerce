"use client";

import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiFetch } from "@/lib/api";
import { useTranslations } from "next-intl";
import { PaginatedDataTable, ColumnDef } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Loader2, MoreHorizontal, Package, Copy } from "lucide-react";
import { ActionMenu } from "@/components/ui/data-table/ActionMenu";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { toast } from "sonner";
import { Link, useRouter } from "@/i18n/routing";

const INITIAL_COLUMNS_CONFIG = [
  { id: 'id', label: 'table.id', align: 'left' as const, className: 'hidden lg:table-cell' },
  { id: 'email', label: 'table.email', align: 'left' as const },
  { id: 'product', label: 'table.product', align: 'left' as const },
  { id: 'price', label: 'table.price', align: 'left' as const },
  { id: 'type', label: 'table.type', align: 'left' as const, className: 'hidden lg:table-cell' },
  { id: 'status', label: 'table.status', align: 'center' as const },
  { id: 'billing_type', label: 'table.billing', align: 'left' as const, className: 'hidden md:table-cell' },
  { id: 'expiration', label: 'table.expiration', align: 'left' as const, className: 'hidden md:table-cell' },
  { id: 'date', label: 'table.date', align: 'left' as const, className: 'hidden sm:table-cell' },
  { id: 'actions', label: 'table.actions', align: 'right' as const },
];

export default function GlobalSubscriptions({
  searchQuery,
  statusFilter,
  billingTypeFilter,
  tableState
}: {
  searchQuery: string,
  statusFilter: string,
  billingTypeFilter: string,
  tableState: any
}) {
  const t = useTranslations('Customers');
  const router = useRouter();
  const { data: subscriptionsData, isLoading: loading, refetch: fetchSubscriptions } = useQuery({
    queryKey: ['sales', 'subscriptions'],
    queryFn: () => apiFetch(`/subscriptions`),
  });

  const allSubscriptions = subscriptionsData?.items || [];

  const copyToClipboard = (text: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    navigator.clipboard.writeText(text);
    toast.success(t('details.copyToClipboard'));
  };

  // Actions
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number, left: number } | null>(null);
  const [performingAction, setPerformingAction] = useState<string | null>(null);
  const [modalConfig, setModalConfig] = useState<{
    type: 'cancel_at_renewal' | 'cancel_immediately' | 'add_free_days' | 'pause' | 'resume' | null;
    subscriptionId: string | null;
  }>({ type: null, subscriptionId: null });
  const [freeDaysInput, setFreeDaysInput] = useState<string>("30");
  const [selectedSubscription, setSelectedSubscription] = useState<any | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const processedSubscriptions = useMemo(() => {
    let result = [...allSubscriptions];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(m =>
        m.id.toLowerCase().includes(q) ||
        m.product?.title?.toLowerCase().includes(q) ||
        m.user?.username?.toLowerCase().includes(q) ||
        m.user?.email?.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(m => {
        const displayStatus = m.payment_collection_paused ? 'paused' : m.status;
        return displayStatus === statusFilter;
      });
    }

    if (billingTypeFilter !== 'all') {
      result = result.filter(m => {
        const isRecurring = !!m.renewal_period_end;
        return billingTypeFilter === 'recurring' ? isRecurring : !isRecurring;
      });
    }

    // Sort result based on tableState.sortConfig
    const { key, direction } = tableState?.sortConfig || {};
    if (key && direction) {
      result.sort((a, b) => {
        let valA: any = null;
        let valB: any = null;

        if (key === 'name') {
          valA = a.user?.name || "";
          valB = b.user?.name || "";
        } else if (key === 'email') {
          valA = a.user?.email || "";
          valB = b.user?.email || "";
        } else if (key === 'product') {
          valA = a.product?.title || "";
          valB = b.product?.title || "";
        } else if (key === 'status') {
          valA = a.payment_collection_paused ? 'paused' : a.status || "";
          valB = b.payment_collection_paused ? 'paused' : b.status || "";
        } else if (key === 'date') {
          valA = a.joined_at || a.created_at || "";
          valB = b.joined_at || b.created_at || "";
        } else {
          valA = a[key] || "";
          valB = b[key] || "";
        }

        if (typeof valA === 'string' && typeof valB === 'string') {
          return direction === 'asc'
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
        }

        if (valA < valB) return direction === 'asc' ? -1 : 1;
        if (valA > valB) return direction === 'asc' ? 1 : -1;
        return 0;
      });
    }

    const total = result.length;
    const paginated = result.slice((pageNumber - 1) * pageSize, pageNumber * pageSize);

    return { items: paginated, totalCount: total };
  }, [allSubscriptions, searchQuery, statusFilter, billingTypeFilter, pageNumber, pageSize, tableState?.sortConfig]);

  const performAction = async (subscriptionId: string, action: string, data?: any) => {
    setPerformingAction(subscriptionId);
    try {
      await apiFetch(`/subscriptions/${subscriptionId}/${action}`, {
        method: 'POST',
        body: JSON.stringify(data)
      });
      toast.success(t('membership.actionSuccess'));
      fetchSubscriptions();
    } catch (error) {
      toast.error(t('membership.actionError'));
    } finally {
      setPerformingAction(null);
    }
  };

  const columns: ColumnDef<any>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
    id: col.id,
    label: col.label,
    align: col.align,
    className: (col as any).className,
    renderCell: (item: any) => {
      if (col.id === 'id') return (
        <div className="flex items-center gap-1.5 group/id max-w-[200px]">
          <Link
            href={`/sales/subscriptions/${item.id}`}
            className="text-zinc-650 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-200"
            title={item.id}
          >
            {item.id}
          </Link>
          <button
            onClick={(e) => copyToClipboard(item.id, e)}
            className="p-1 opacity-0 group-hover/id:opacity-100 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>
        </div>
      );
      if (col.id === 'email') return (
        <div className="flex items-center gap-1.5 group/email">
          <Link
            href={`/sales/customers/${item.user?.id}`}
            className="underline decoration-dashed underline-offset-4  text-zinc-650 hover:text-zinc-900 dark:hover:text-zinc-200 truncate max-w-[200px]"
          >
            {item.user?.email || "Unknown"}
          </Link>
          {item.user?.email && (
            <button
              onClick={(e) => copyToClipboard(item.user?.email, e)}
              className="p-1 opacity-0 group-hover/email:opacity-100 hover:bg-zinc-100 dark:hover:bg-white/10 rounded transition-all text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      );
      if (col.id === 'product') return (
        <div className="flex items-center gap-3">
          <Link
            href={`/products/${item.productId || item.product?.id}`}
            className="underline decoration-dashed underline-offset-4  text-zinc-655 hover:text-zinc-900 dark:text-zinc-300 dark:hover:text-zinc-200 truncate max-w-[180px]"
          >
            {item.productId || item.product?.id || "Unknown Product"}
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
        let displayStatus = item.status;
        let combinedLabel = null;

        if (item.payment_collection_paused) {
          displayStatus = 'paused';
        } else if (item.cancel_at_period_end) {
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
      if (col.id === 'expiration') return item.renewal_period_end ? (
        <DetailedDate date={item.renewal_period_end} />
      ) : (
        <span className="text-zinc-400">—</span>
      );
      if (col.id === 'date') return <DetailedDate date={item.joined_at} />;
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
                      setModalConfig({ type: 'add_free_days', subscriptionId: item.id });
                    }
                  },
                  {
                    label: t('membership.actions.pause'),
                    disabled: item.payment_collection_paused,
                    onClick: () => {
                      setSelectedSubscription(item);
                      setModalConfig({ type: 'pause', subscriptionId: item.id });
                    }
                  },
                  {
                    label: t('membership.actions.resume'),
                    disabled: !item.payment_collection_paused,
                    onClick: () => {
                      setSelectedSubscription(item);
                      setModalConfig({ type: 'resume', subscriptionId: item.id });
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
                      setSelectedSubscription(item);
                      setModalConfig({ type: 'cancel_at_renewal', subscriptionId: item.id });
                    }
                  },
                  {
                    label: t('membership.actions.cancelImmediately'),
                    variant: 'destructive' as const,
                    disabled: item.status === 'canceled',
                    onClick: () => {
                      setSelectedSubscription(item);
                      setModalConfig({ type: 'cancel_immediately', subscriptionId: item.id });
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
      <PaginatedDataTable
        data={processedSubscriptions.items}
        columns={columns}
        tableState={tableState}
        loading={loading}
        loadingText="Fetching subscriptions..."
        emptyText="No subscriptions found"
        emptyIcon={<Package className="w-6 h-6" />}
        getKey={(item) => item.id}
        bt={(key) => key === '' ? '' : t(key, { defaultValue: key })}
        pagination={{
          pageSize,
          setPageSize,
          pageNumber,
          setPageNumber,
          totalCount: processedSubscriptions.totalCount
        }}
      />

      <ConfirmModal
        isOpen={modalConfig.type === 'cancel_at_renewal'}
        onClose={() => setModalConfig({ type: null, subscriptionId: null })}
        onConfirm={async () => {
          if (modalConfig.subscriptionId) {
            await performAction(modalConfig.subscriptionId, 'cancel', { cancellation_mode: 'at_period_end' });
            setModalConfig({ type: null, subscriptionId: null });
          }
        }}
        title={t('membership.prompts.cancelAtRenewalTitle') || t('membership.actions.cancelAtRenewal')}
        description={
          <div className="space-y-2">
            <p>{t('membership.prompts.cancelAtRenewalConfirm')}</p>
            {selectedSubscription?.renewal_period_end && (
              <p className="text-xs text-amber-600 dark:text-amber-400 ">
                {t('membership.prompts.cancelTimeWarning', {
                  time: (() => {
                    const end = new Date(selectedSubscription.renewal_period_end);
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
        onClose={() => setModalConfig({ type: null, subscriptionId: null })}
        onConfirm={async () => {
          if (modalConfig.subscriptionId) {
            await performAction(modalConfig.subscriptionId, 'cancel', { cancellation_mode: 'immediate' });
            setModalConfig({ type: null, subscriptionId: null });
          }
        }}
        title={t('membership.prompts.cancelImmediatelyTitle') || t('membership.actions.cancelImmediately')}
        description={t('membership.prompts.cancelImmediatelyConfirm')}
        isDestructive
        isLoading={!!performingAction}
      />

      <ConfirmModal
        isOpen={modalConfig.type === 'add_free_days'}
        onClose={() => setModalConfig({ type: null, subscriptionId: null })}
        onConfirm={async () => {
          if (modalConfig.subscriptionId && freeDaysInput && !isNaN(parseInt(freeDaysInput))) {
            await performAction(modalConfig.subscriptionId, 'add_free_days', { free_days: parseInt(freeDaysInput) });
            setModalConfig({ type: null, subscriptionId: null });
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
        onClose={() => setModalConfig({ type: null, subscriptionId: null })}
        onConfirm={async () => {
          if (modalConfig.subscriptionId) {
            await performAction(modalConfig.subscriptionId, 'pause', { void_payments: false });
            setModalConfig({ type: null, subscriptionId: null });
          }
        }}
        title={t('membership.actions.pause')}
        description={t('membership.prompts.pauseConfirm')}
        isLoading={!!performingAction}
      />

      <ConfirmModal
        isOpen={modalConfig.type === 'resume'}
        onClose={() => setModalConfig({ type: null, subscriptionId: null })}
        onConfirm={async () => {
          if (modalConfig.subscriptionId) {
            await performAction(modalConfig.subscriptionId, 'resume');
            setModalConfig({ type: null, subscriptionId: null });
          }
        }}
        title={t('membership.actions.resume')}
        description={t('membership.prompts.resumeConfirm')}
        isLoading={!!performingAction}
      />
    </div>
  );
}
