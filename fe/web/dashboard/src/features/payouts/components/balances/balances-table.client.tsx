"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { useSearchParams } from "next/navigation";

import {
  PaginatedDataTable,
  ColumnDef
} from "@/components/ui/data-table";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { CopyButton } from "@/components/ui/CopyButton";

import { useBalances } from "../../hooks/use-balances";
import { BalanceEntry, BalanceListResponse } from "../../types";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useBalancesTableContext } from "./BalancesTableContext";


interface Props {
  initialData: BalanceListResponse;
  searchParams: Record<string, string | string[] | undefined>;
}

const INITIAL_COLUMNS_CONFIG = [
  { id: 'event_type', label: 'table.eventType', align: 'left' as const },
  { id: 'reference_object_id', label: 'table.referenceId', align: 'left' as const, className: 'hidden md:table-cell' },
  { id: 'amount', label: 'table.amount', align: 'left' as const },
  { id: 'currency', label: 'table.currency', align: 'center' as const, className: 'hidden lg:table-cell' },
  { id: 'is_credit', label: 'table.type', align: 'center' as const, className: 'hidden sm:table-cell' },
  { id: 'created_at', label: 'table.date', align: 'right' as const, className: 'hidden sm:table-cell' },
];

export function BalancesTable({ initialData, searchParams }: Props) {
  const bt = useTranslations('Balances');
  const router = useRouter();
  const pathname = usePathname();
  const urlSearchParams = useSearchParams();

  const { tableState } = useBalancesTableContext();

  const urlPage = Number(urlSearchParams.get('page')) || 1;
  const urlPageSize = Number(urlSearchParams.get('pageSize')) || 10;

  const [page, setPage] = useState(urlPage);
  const [pageSize, setPageSize] = useState(urlPageSize);

  // Sync state from URL when URL parameters change
  useEffect(() => {
    setPage(urlPage);
    setPageSize(urlPageSize);
  }, [urlPage, urlPageSize]);

  // Sync URL parameters when local state changes (batches multiple rapid changes into a single transition)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const currentUrlPage = Number(params.get('page')) || 1;
    const currentUrlPageSize = Number(params.get('pageSize')) || 10;

    if (page !== currentUrlPage || pageSize !== currentUrlPageSize) {
      params.set('page', page.toString());
      params.set('pageSize', pageSize.toString());
      router.push(`${pathname}?${params.toString()}`, { scroll: false });
    }
  }, [page, pageSize, pathname, router]);

  const search = urlSearchParams.get('search') || undefined;
  const eventType = urlSearchParams.get('eventType') || 'all';
  const currency = urlSearchParams.get('currency') || 'all';
  const from = urlSearchParams.get('from') || undefined;
  const to = urlSearchParams.get('to') || undefined;

  const isInitialRender =
    page === (Number(searchParams.page) || 1) &&
    pageSize === (Number(searchParams.pageSize) || 10) &&
    eventType === (searchParams.eventType || 'all') &&
    currency === (searchParams.currency || 'all') &&
    search === searchParams.search;

  const { data, isLoading } = useBalances({
    pageNumber: page,
    pageSize,
    search,
    eventType,
    currency,
    createdAtGte: from ? new Date(from).toISOString() : undefined,
    createdAtLte: to ? new Date(to).toISOString() : undefined,
  }, isInitialRender ? initialData : undefined);

  const formatEventType = (type: string) => {
    if (type === 'payout' || type === 'withdrawal') return 'Withdrawal';
    return type.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  };

  const columns: ColumnDef<BalanceEntry>[] = INITIAL_COLUMNS_CONFIG.map(col => ({
    id: col.id,
    label: col.label,
    align: col.align as 'left' | 'center' | 'right',
    className: (col as any).className,
    renderCell: (entry) => {
      if (col.id === 'event_type') return (
        <StatusBadge status={entry.event_type} t={bt}>
          {formatEventType(entry.event_type)}
        </StatusBadge>
      );
      if (col.id === 'reference_object_id') return (
        <div className="flex items-center gap-2 group/copy">
          {entry.event_type === 'payment' || entry.event_type === 'payment_fees' ? (
            <Link
              href={`/transactions/payments/${entry.source_whop_id}`}
              className="text-zinc-900 dark:text-zinc-200 hover:text-blue-600 underline decoration-dotted decoration-zinc-900 dark:decoration-zinc-200 underline-offset-[5px] decoration-[1.2px] transition-colors"
            >
              {entry.source_whop_id}
            </Link>
          ) : (
            <span className="text-zinc-900 dark:text-zinc-200">
              {entry.source_whop_id}
            </span>
          )}
          <CopyButton value={entry.source_whop_id} />
        </div>
      );
      if (col.id === 'amount') return (
        <span className={` tracking-tight ${entry.is_credit ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
          {entry.is_credit ? '+' : '-'}{entry.amount.toLocaleString('en-US', { style: 'currency', currency: entry.currency || 'USD' })}
        </span>
      );
      if (col.id === 'currency') return (
        <span className=" text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-200/5 px-2 py-1 rounded-md">{entry.currency}</span>
      );
      if (col.id === 'is_credit') return (
        <span className={`inline-flex items-center gap-1.5  ${entry.is_credit ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
          {entry.is_credit ? <ArrowDownRight className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
          {entry.is_credit ? bt('table.credit') : bt('table.debit')}
        </span>
      );
      if (col.id === 'created_at') return (
        <DetailedDate date={entry.created_at} />
      );
      return null;
    }
  }));

  const handlePageChange = (pageOrFn: number | ((p: number) => number)) => {
    setPage(pageOrFn);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  return (
    <PaginatedDataTable
      data={data?.items || []}
      columns={columns}
      tableState={tableState}
      loading={isLoading}
      loadingText={bt('loading')}
      emptyText={bt('empty')}
      getKey={(entry) => entry.id}
      bt={bt}
      pagination={{
        pageSize,
        setPageSize: handlePageSizeChange,
        pageNumber: page,
        setPageNumber: handlePageChange,
        totalCount: data?.total_count || 0
      }}
    />
  );
}
