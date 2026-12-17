"use client";

import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { CreditCard, Receipt } from "lucide-react";
import { PaginatedDataTable, ColumnDef, useDataTable } from "@/components/ui/data-table";
import { DetailedDate } from "@/components/ui/DetailedDate";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { getCurrencySymbol, getCurrencyDivisor } from "@/lib/currencies";
import { IPayment } from "@/features/sales/types/subscription";
import { CopyButton } from "@/components/ui/CopyButton";

interface SubscriptionPaymentsProps {
  payments: IPayment[];
}

const PAYMENT_COLUMNS_CONFIG = [
  { id: "whopId", label: "table.paymentId", align: "left" as const },
  { id: "amount", label: "table.amount", align: "center" as const },
  { id: "status", label: "table.status", align: "center" as const },
  { id: "paymentMethod", label: "table.method", align: "left" as const },
  { id: "billingReason", label: "table.billingReason", align: "left" as const },
  { id: "paidAt", label: "table.date", align: "right" as const },
];

export function SubscriptionPayments({ payments }: SubscriptionPaymentsProps) {
  const t = useTranslations("Customers");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const tableState = useDataTable({
    initialColumns: PAYMENT_COLUMNS_CONFIG,
    initialSort: { key: "paidAt", direction: "desc" },
  });

  // Client-side sorting based on tableState.sortConfig
  const sortedPayments = [...payments].sort((a, b) => {
    const { key, direction } = tableState.sortConfig;
    if (!key || !direction) return 0;

    const valA = a[key as keyof IPayment];
    const valB = b[key as keyof IPayment];

    if (valA === undefined || valA === null) return 1;
    if (valB === undefined || valB === null) return -1;

    if (typeof valA === "string" && typeof valB === "string") {
      return direction === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    }

    if (valA < valB) return direction === "asc" ? -1 : 1;
    if (valA > valB) return direction === "asc" ? 1 : -1;
    return 0;
  });

  // Client-side pagination
  const paginatedPayments = sortedPayments.slice(
    (pageNumber - 1) * pageSize,
    pageNumber * pageSize
  );

  const columns: ColumnDef<IPayment>[] = PAYMENT_COLUMNS_CONFIG.map((col) => ({
    id: col.id,
    label: col.label,
    align: col.align,
    renderCell: (item: IPayment) => {
      if (col.id === "whopId") {
        return (
          <div className="flex items-center gap-1.5 group/copy">
            <Link
              href={`/transactions/payments/${item.whopId || item.id}`}
              className="text-zinc-950 dark:text-zinc-200 underline decoration-dashed underline-offset-4 hover:text-zinc-600 dark:hover:text-zinc-400 transition-colors"
            >
              {item.whopId || item.id}
            </Link>
            <CopyButton value={item.whopId || item.id} />
          </div>
        );
      }
      if (col.id === "amount") {
        const divisor = getCurrencyDivisor(item.currency);
        return (
          <span className=" text-zinc-950 dark:text-zinc-200">
            {getCurrencySymbol(item.currency)} {(Number(item.amount || 0) / divisor).toFixed(2)}
          </span>
        );
      }
      if (col.id === "status") {
        return <StatusBadge status={item.status} t={t} />;
      }
      if (col.id === "paymentMethod") {
        return (
          <div className="flex items-center gap-1.5 text-zinc-950 dark:text-zinc-200">
            <CreditCard className="w-3.5 h-3.5 opacity-60" />
            <span className="capitalize">{item.paymentMethod || "Card"}</span>
            {item.cardLast4 && (
              <span className=" text-zinc-500 dark:text-zinc-400"> {item.cardLast4}</span>
            )}
          </div>
        );
      }
      if (col.id === "billingReason") {
        const reason = item.billingReason || "one_time";
        const isRecurring = reason.includes("subscription") || reason === "renewal" || reason === "subscription_cycle";
        const isUsage = reason === "usage_based";
        return (
          <span className="text-zinc-600 dark:text-zinc-400  capitalize">
            {isUsage ? (t("subDetail.metersAddons.metersHeader") || "Usage") : isRecurring ? t("membership.recurring") : t("membership.oneTime")}
          </span>
        );
      }
      if (col.id === "paidAt") {
        return <DetailedDate date={item.paidAt} />;
      }
      return null;
    },
  }));

  return (
    <PaginatedDataTable
      data={paginatedPayments}
      columns={columns}
      tableState={tableState}
      emptyText={t("subDetail.info.noInvoices") || "No invoices found for this subscription"}
      emptyIcon={<Receipt className="w-6 h-6 text-zinc-400" />}
      getKey={(item) => item.id}
      bt={(key) => key === "" ? "" : t(key, { defaultValue: key })}
      pagination={{
        pageSize,
        setPageSize,
        pageNumber,
        setPageNumber,
        totalCount: payments.length,
      }}
    />
  );
}
