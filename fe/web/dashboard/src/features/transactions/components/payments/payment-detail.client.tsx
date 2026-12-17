"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheck, RefreshCw, ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { RefundModal } from "@/features/transactions/components/refunds/refund-modal.client";
import { DataTable, useDataTable } from "@/components/ui/data-table";
import { BackButton } from "@/components/ui/BackButton";
import { TransactionDetails } from "@/features/transactions/components/payments/sidebar/transaction-details.client";
import { CardInformation } from "@/features/transactions/components/payments/sidebar/card-information.client";
import { CustomerDetails } from "@/features/transactions/components/payments/sidebar/customer-details.client";
import { MetadataSection } from "@/features/transactions/components/payments/sidebar/metadata-section.client";
import { ProductCartSection } from "@/features/transactions/components/payments/sidebar/product-cart-section.client";
import { BusinessDetails } from "@/features/transactions/components/payments/sidebar/business-details.client";
import { PaymentBreakdown } from "@/features/transactions/components/payments/payment-breakdown.client";
import { PaymentHero } from "@/features/transactions/components/payments/payment-hero.client";
import { PaymentDetailSkeleton } from "@/features/transactions/components/payments/payment-detail.skeleton";
import { EntitlementsSection } from "@/features/transactions/components/payments/entitlements-section.client";
import { TransactionsService } from "../../services/transactions.service";
import { computeBreakdown, formatCurrency } from "../../utils/payment-detail.utils";
import { IPayment } from "../../types";

interface PaymentDetailClientProps {
  id: string;
  initialPayment: IPayment;
  initialLedger: any[];
  forbidden?: boolean;
}

export function PaymentDetailClient({
  id,
  initialPayment,
  initialLedger,
  forbidden: initialForbidden = false
}: PaymentDetailClientProps) {
  const t = useTranslations('Payments');
  const queryClient = useQueryClient();
  const router = useRouter();

  const [isRefundModalOpen, setIsRefundModalOpen] = useState(false);
  const [isTaxExpanded, setIsTaxExpanded] = useState(false);
  const [isFeesExpanded, setIsFeesExpanded] = useState(false);

  // When server renders forbidden=true, it may be a race condition caused by mode switching
  // (e.g. SSR ran with stale/missing test-mode cookies right after toggleLiveMode).
  // We immediately retry client-side with the correct cookies — if this succeeds, we show
  // the payment normally. If client-side also returns 403 then it is a real permission error.
  const { data: payment, isLoading: isPaymentLoading, error: paymentError } = useQuery({
    queryKey: ['transactions', 'payments', id],
    queryFn: () => TransactionsService.getPaymentDetails(id),
    initialData: initialForbidden ? undefined : initialPayment,
    retry: initialForbidden ? 1 : 0,
    retryDelay: 800,
  });

  const { data: ledgerData, isLoading: isLedgerLoading } = useQuery({
    queryKey: ['transactions', 'payments', id, 'ledger'],
    queryFn: () => TransactionsService.getPaymentLedger(id),
    initialData: initialForbidden ? undefined : { items: initialLedger },
    enabled: !initialForbidden || !!payment,
  });

  // Determine if we should show forbidden: only when SSR says forbidden AND client-side query also failed
  const isForbidden = initialForbidden && !payment && !isPaymentLoading && !!paymentError;

  const REFUND_COLUMNS = [
    {
      id: 'amount',
      label: 'table.amount',
      align: 'left' as const,
      renderCell: (row: any) => <span className="">{formatCurrency(row.amount, row.currency)}</span>
    },
    {
      id: 'status',
      label: 'table.status',
      align: 'left' as const,
      renderCell: (row: any) => <StatusBadge status={row.status} t={t} />
    },
    {
      id: 'id',
      label: 'table.id',
      align: 'left' as const,
      renderCell: (row: any) => <span className=" text-zinc-600 dark:text-zinc-300">{row.refund_id}</span>
    },
    {
      id: 'payment',
      label: 'sidebar.paymentId',
      align: 'left' as const,
      renderCell: (row: any) => <span className=" text-zinc-600 dark:text-zinc-300 underline">{row.payment_id}</span>
    },
    {
      id: 'type',
      label: 'sidebar.paymentType',
      align: 'left' as const,
      renderCell: (row: any) => <span className="text-zinc-600 dark:text-zinc-300">{row.is_partial ? 'Partial refund' : 'Full refund'}</span>
    }
  ];

  const tableState = useDataTable({ initialColumns: REFUND_COLUMNS });

  const copyToClipboard = (text: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(text);
  };

  // Show skeleton while: initial load, OR after SSR forbidden we are retrying client-side
  if (isPaymentLoading || (initialForbidden && !isForbidden && !payment)) return <PaymentDetailSkeleton />;

  if (isForbidden) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 rounded-3xl bg-zinc-900 dark:bg-zinc-200 flex items-center justify-center text-zinc-200 dark:text-black shadow-2xl rotate-3">
          <ShieldCheck className="w-12 h-12" />
        </div>
        <div className="max-w-md space-y-4">
          <h2 className="text-xl text-black dark:text-zinc-200 tracking-tight">Access Denied</h2>
          <p className="text-zinc-600 dark:text-zinc-300 dark:text-zinc-400 leading-relaxed">
            You do not have permission to view this transaction.
          </p>
        </div>
        <button
          onClick={() => router.push('/transactions/payments')}
          type="button"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 text-zinc-100 dark:text-zinc-900 text-sm font-medium hover:opacity-90 active:scale-95 transition-all shadow-md"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Payments
        </button>
      </div>
    );
  }

  if (!payment) return null;

  const ledgerEntries = ledgerData?.items || [];
  const breakdown = computeBreakdown(payment, ledgerEntries);
  const refunds = (payment as any).refunds || [];

  return (
    <div className="max-w-8xl mx-auto  pb-20 pt-4 space-y-10">
      <div className="flex items-center gap-4">
        <BackButton fallbackUrl="/transactions/payments" />
        <h2 className="text-xl text-zinc-900 dark:text-zinc-200">Transaction details — <span className="">{id}</span></h2>
      </div>

      <PaymentHero
        payment={payment}
        breakdown={breakdown}
        t={t}
        formatCurrency={formatCurrency}
        onDownloadInvoice={() => window.open(`/transactions/payments/${id}/print`, '_blank')}
        onInitiateRefund={() => setIsRefundModalOpen(true)}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-12">
          <PaymentBreakdown
            payment={payment}
            breakdown={breakdown}
            t={t}
            formatCurrency={formatCurrency}
            isTaxExpanded={isTaxExpanded}
            setIsTaxExpanded={setIsTaxExpanded}
            isFeesExpanded={isFeesExpanded}
            setIsFeesExpanded={setIsFeesExpanded}
          />

          {(payment as any).order && ((payment as any).order.filesSnapshot || (payment as any).order.licenseKey) && (
            <EntitlementsSection order={(payment as any).order} t={t} />
          )}

          {refunds.length > 0 && (
            <section className="space-y-6">
              <h3 className=" text-zinc-900 dark:text-zinc-200 ">{t('table.refund')}s</h3>
              <DataTable
                columns={REFUND_COLUMNS}
                tableState={tableState}
                bt={t}
                getKey={(row: any) => row.refund_id}
                data={refunds}
              />
            </section>
          )}
        </div>

        <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl divide-y divide-zinc-300 dark:divide-zinc-700 overflow-hidden">
          <TransactionDetails payment={payment} t={t} formatCurrency={formatCurrency} copyToClipboard={copyToClipboard} />
          <CardInformation payment={payment} t={t} />
          <CustomerDetails payment={payment} t={t} copyToClipboard={copyToClipboard} />
          <MetadataSection payment={payment} t={t} copyToClipboard={copyToClipboard} />
          <ProductCartSection payment={payment} t={t} formatCurrency={formatCurrency} />
          <BusinessDetails payment={payment} t={t} copyToClipboard={copyToClipboard} />
        </div>
      </div>

      <AnimatePresence>
        {isRefundModalOpen && (
          <RefundModal
            payment={payment}
            onClose={() => setIsRefundModalOpen(false)}
            onSuccess={() => {
              setIsRefundModalOpen(false);
              queryClient.invalidateQueries({ queryKey: ['transactions', 'payments', id] });
              queryClient.invalidateQueries({ queryKey: ['transactions', 'payments', id, 'ledger'] });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
